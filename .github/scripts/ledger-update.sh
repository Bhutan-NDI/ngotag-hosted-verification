#!/bin/sh

# Prints the deployment manifest with one deployment recorded in its ledger.
#
#   deploy    the record becomes `.release.deployed`; the release it replaces moves to
#             the front of `.release.history` (at most 20 entries are kept), so a later
#             rollback has the previous release, its commit and its bundle checksum.
#   rollback  the record must be the newest history entry (the release a rollback
#             redeploys); it becomes `.release.deployed` and leaves the history, so a
#             second rollback steps back one more release. The release that was running
#             is not kept: it is named by the record's `rolled_back_from`.

set -eu

if [ "$#" -ne 3 ]; then
  echo "usage: $0 <manifest> <deployed-record> <deploy|rollback>" >&2
  exit 2
fi

manifest=$1
record=$2
mode=$3

test -f "$manifest" || { echo "manifest does not exist: $manifest" >&2; exit 1; }
test -f "$record" || { echo "deployed record does not exist: $record" >&2; exit 1; }

case "$mode" in
  deploy)
    jq --slurpfile record "$record" '
      $record[0] as $new
      | .release.deployed as $old
      | .release.history = (
          ((if $old != null and $old.github_release != $new.github_release then [$old] else [] end)
            + ((.release.history // []) | map(select(.github_release != $new.github_release))))
          | .[:20])
      | .release.deployed = $new' "$manifest" ;;
  rollback)
    jq --slurpfile record "$record" '
      $record[0] as $new
      | (.release.history // []) as $history
      | if ($new.rollback != true) or ($new.rolled_back_from | type) != "string" then
          error("a rollback record must say it is a rollback and what it rolled back from")
        elif ($history | length) == 0 or $history[0].github_release != $new.github_release then
          error("the ledger changed: the previous release is no longer " + $new.github_release)
        else .release.history = $history[1:] | .release.deployed = $new end' "$manifest" ;;
  *) echo "mode must be deploy or rollback" >&2; exit 2 ;;
esac
