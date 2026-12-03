#!/bin/sh

# Chooses the release a rollback redeploys: the newest entry in the environment's
# ledger history, which is the release that ran before the current one. Prints
# key=value lines:
#   current_tag, target_tag, target_version, target_commit, target_sha256, record
# `record` is the whole history entry as one line of JSON.
#
# It refuses when there is nothing to roll back to, or when the entry is not a
# published release of this environment's own channel (a QA environment only
# rolls back to a -qa.N release, Stage to -rc.N, Prod to a stable vX.Y.Z), so a
# rollback can never take an environment to a release of another channel.

set -eu

if [ "$#" -ne 3 ]; then
  echo "usage: $0 <release-contract> <environment> <manifest>" >&2
  exit 2
fi

contract=$1
environment=$2
manifest=$3

test -f "$contract" || { echo "release contract does not exist: $contract" >&2; exit 1; }
test -f "$manifest" || { echo "deployment manifest does not exist: $manifest" >&2; exit 1; }

jq -r --arg environment "$environment" --slurpfile contract "$contract" '
  def fail($message): error($message);
  $contract[0] as $c
  | ($c.environments[$environment] // fail("unknown environment " + $environment)) as $env
  | ($c.release.tag_prefix | gsub("(?<c>[.\\\\/+*?()|\\[\\]{}^$])"; "\\\(.c)")) as $prefix
  | (if $env.channel == "stable" then "^" + $prefix + "[0-9]+\\.[0-9]+\\.[0-9]+$"
     else "^" + $prefix + "[0-9]+\\.[0-9]+\\.[0-9]+-" + $env.channel + "\\.[1-9][0-9]*$" end) as $series
  | .release.deployed as $current
  | (.release.history // []) as $history
  | if ($current | type) != "object" or ($current.github_release | type) != "string" then
      fail($environment + " has no recorded release; there is nothing to roll back")
    elif ($history | length) == 0 then
      fail($environment + " has no earlier release recorded in the ledger; a rollback needs a release before the current one")
    else $history[0] end
  | . as $target
  | if (.github_release | type) != "string" or (.github_release | test($series) | not) then
      fail("the previous release " + (.github_release | tostring) + " is not a " + $env.channel + " release of " + $environment)
    elif .github_release == $current.github_release then
      fail("the previous release is the release that is already deployed")
    elif (.artifact_sha256 | type) != "string" or (.artifact_sha256 | test("^[0-9a-f]{64}$") | not) then
      fail("the previous release has no recorded bundle checksum")
    elif (.commit | type) != "string" or (.commit | test("^[0-9a-f]{40}$") | not) then
      fail("the previous release has no recorded source commit")
    else
      "current_tag=\($current.github_release)",
      "target_tag=\(.github_release)",
      "target_version=\(.version)",
      "target_commit=\(.commit)",
      "target_sha256=\(.artifact_sha256)",
      "record=\(. | tojson)"
    end
' "$manifest"
