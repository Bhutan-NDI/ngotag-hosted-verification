#!/bin/sh

# Tests the rollback target selection and the ledger updates for a deployment and a rollback.

set -eu

scripts=.github/scripts
contract=.github/hosted-verification-release-contract.json
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT HUP INT TERM

sha_a=$(printf 'a%.0s' $(seq 1 64))
sha_b=$(printf 'b%.0s' $(seq 1 64))
sha_c=$(printf 'c%.0s' $(seq 1 64))
commit_a=$(printf '1%.0s' $(seq 1 40))
commit_b=$(printf '2%.0s' $(seq 1 40))
commit_c=$(printf '3%.0s' $(seq 1 40))

record() { # version tag sha commit
  jq -n --arg version "$1" --arg tag "$2" --arg sha "$3" --arg commit "$4" \
    '{version: $version, github_release: $tag, artifact_sha256: $sha, commit: $commit, promoted_from: null}'
}

# A QA ledger: qa.3 is deployed, qa.2 and qa.1 ran before it.
jq -n \
  --argjson now "$(record 0.1.0-qa.3 hosted-verification/v0.1.0-qa.3 "$sha_c" "$commit_c")" \
  --argjson one "$(record 0.1.0-qa.2 hosted-verification/v0.1.0-qa.2 "$sha_b" "$commit_b")" \
  --argjson two "$(record 0.1.0-qa.1 hosted-verification/v0.1.0-qa.1 "$sha_a" "$commit_a")" '{
    schema_version: 1, environment: "qa", enabled: true,
    release: {next_version: "0.1.0", deployed: $now, history: [$one, $two]},
    deployment: {allowed_branch: "develop", aws_region: "ap-southeast-1", bucket: "bucket-qa-example",
      site_url: "https://id-qa.example.bt", build_values: {}}
  }' > "$work/qa.json"
sh "$scripts/validate-deployment-manifest.sh" "$contract" qa "$work/qa.json" || { echo "rejected a valid QA ledger with history" >&2; exit 1; }

select_target() { sh "$scripts/select-rollback-target.sh" "$contract" "$1" "$2" 2>"$work/error"; }
value() { printf '%s\n' "$1" | sed -n "s/^$2=//p"; }

# The newest history entry is the target.
out=$(select_target qa "$work/qa.json")
test "$(value "$out" target_tag)" = hosted-verification/v0.1.0-qa.2 || { echo "wrong rollback target" >&2; exit 1; }
test "$(value "$out" current_tag)" = hosted-verification/v0.1.0-qa.3 || { echo "wrong current release" >&2; exit 1; }
test "$(value "$out" target_sha256)" = "$sha_b" || { echo "wrong target checksum" >&2; exit 1; }
test "$(value "$out" target_commit)" = "$commit_b" || { echo "wrong target commit" >&2; exit 1; }
printf '%s\n' "$(value "$out" record)" | jq -e '.version == "0.1.0-qa.2"' >/dev/null || { echo "wrong target record" >&2; exit 1; }

refuses() { # description environment manifest
  if select_target "$2" "$3" >/dev/null; then echo "selected a rollback target for $1" >&2; exit 1; fi
}
jq 'del(.release.history)' "$work/qa.json" > "$work/no-history.json"
refuses "an environment with no history" qa "$work/no-history.json"
jq '.release.history = []' "$work/qa.json" > "$work/empty-history.json"
refuses "an environment with an empty history" qa "$work/empty-history.json"
jq '.release.deployed = null' "$work/qa.json" > "$work/nothing-deployed.json"
refuses "an environment with nothing deployed" qa "$work/nothing-deployed.json"
jq '.release.history[0].github_release = .release.deployed.github_release' "$work/qa.json" > "$work/same.json"
refuses "the release that is already deployed" qa "$work/same.json"
jq '.release.history[0] |= (.github_release = "hosted-verification/v0.1.0-rc.1" | .version = "0.1.0-rc.1")' "$work/qa.json" > "$work/other-channel.json"
refuses "a release of another channel" qa "$work/other-channel.json"
jq '.release.history[0] |= (.github_release = "hosted-verification/v0.1.0")' "$work/qa.json" > "$work/stable.json"
refuses "a stable release on QA" qa "$work/stable.json"
refuses "an unknown environment" dev "$work/qa.json"

# Prod rolls back to a stable release only.
jq -n \
  --argjson now "$(record 0.2.0 hosted-verification/v0.2.0 "$sha_b" "$commit_b")" \
  --argjson one "$(record 0.1.0 hosted-verification/v0.1.0 "$sha_a" "$commit_a")" '{
    schema_version: 1, environment: "prod", enabled: true,
    release: {deployed: $now, history: [$one]},
    deployment: {allowed_branch: "main", aws_region: "ap-southeast-1", bucket: "bucket-prod-example",
      site_url: "https://id.example.bt"}
  }' > "$work/prod.json"
out=$(select_target prod "$work/prod.json")
test "$(value "$out" target_tag)" = hosted-verification/v0.1.0 || { echo "wrong Prod rollback target" >&2; exit 1; }
jq '.release.history[0] |= (.github_release = "hosted-verification/v0.1.0-rc.1")' "$work/prod.json" > "$work/prod-rc.json"
refuses "a release candidate on Prod" prod "$work/prod-rc.json"

# A deployment moves the release it replaces to the front of the history.
record 0.1.0-qa.4 hosted-verification/v0.1.0-qa.4 "$sha_a" "$commit_a" > "$work/new.json"
sh "$scripts/ledger-update.sh" "$work/qa.json" "$work/new.json" deploy > "$work/after-deploy.json"
jq -e '.release.deployed.github_release == "hosted-verification/v0.1.0-qa.4" and
  ([.release.history[].github_release] == ["hosted-verification/v0.1.0-qa.3", "hosted-verification/v0.1.0-qa.2", "hosted-verification/v0.1.0-qa.1"])' \
  "$work/after-deploy.json" >/dev/null || { echo "a deployment did not push the old release onto the history" >&2; exit 1; }
sh "$scripts/validate-deployment-manifest.sh" "$contract" qa "$work/after-deploy.json" || { echo "a deployed ledger failed validation" >&2; exit 1; }

# The first deployment of an environment has nothing to push.
jq '.release = {next_version: "0.1.0", deployed: null}' "$work/qa.json" > "$work/first.json"
sh "$scripts/ledger-update.sh" "$work/first.json" "$work/new.json" deploy > "$work/after-first.json"
jq -e '.release.history == [] and .release.deployed.version == "0.1.0-qa.4"' "$work/after-first.json" >/dev/null \
  || { echo "the first deployment left a bad history" >&2; exit 1; }

# A retried deployment of the same release does not duplicate it.
sh "$scripts/ledger-update.sh" "$work/after-deploy.json" "$work/new.json" deploy > "$work/retried.json"
test "$(jq -cS . "$work/retried.json")" = "$(jq -cS . "$work/after-deploy.json")" || { echo "a retried deployment changed the ledger" >&2; exit 1; }

# The history is capped.
jq '.release.history = [range(0; 20) | {version: "v", github_release: "r\(.)", artifact_sha256: ("a" * 64), commit: ("1" * 40)}]' \
  "$work/qa.json" > "$work/long.json"
sh "$scripts/ledger-update.sh" "$work/long.json" "$work/new.json" deploy | jq -e '.release.history | length == 20' >/dev/null \
  || { echo "the history grew past its cap" >&2; exit 1; }

# A rollback makes the target the deployed release again and takes it out of the history.
printf '%s\n' "$(value "$(select_target qa "$work/qa.json")" record)" \
  | jq '. + {rollback: true, rolled_back_from: "hosted-verification/v0.1.0-qa.3"}' > "$work/rollback-record.json"
sh "$scripts/ledger-update.sh" "$work/qa.json" "$work/rollback-record.json" rollback > "$work/after-rollback.json"
jq -e '.release.deployed.github_release == "hosted-verification/v0.1.0-qa.2" and .release.deployed.rollback == true and
  .release.deployed.rolled_back_from == "hosted-verification/v0.1.0-qa.3" and
  ([.release.history[].github_release] == ["hosted-verification/v0.1.0-qa.1"])' "$work/after-rollback.json" >/dev/null \
  || { echo "a rollback left a bad ledger" >&2; exit 1; }
sh "$scripts/validate-deployment-manifest.sh" "$contract" qa "$work/after-rollback.json" || { echo "a rolled-back ledger failed validation" >&2; exit 1; }

# A second rollback steps back one more release.
out=$(select_target qa "$work/after-rollback.json")
test "$(value "$out" target_tag)" = hosted-verification/v0.1.0-qa.1 || { echo "a second rollback did not step back" >&2; exit 1; }

# A rollback is refused when the ledger moved on, or when the record is not a rollback.
sh "$scripts/ledger-update.sh" "$work/after-deploy.json" "$work/rollback-record.json" rollback >/dev/null 2>&1 \
  && { echo "a rollback was recorded against a ledger that moved on" >&2; exit 1; }
record 0.1.0-qa.2 hosted-verification/v0.1.0-qa.2 "$sha_b" "$commit_b" > "$work/plain.json"
sh "$scripts/ledger-update.sh" "$work/qa.json" "$work/plain.json" rollback >/dev/null 2>&1 \
  && { echo "a record that is not a rollback was accepted as one" >&2; exit 1; }
sh "$scripts/ledger-update.sh" "$work/qa.json" "$work/new.json" other >/dev/null 2>&1 \
  && { echo "an unknown ledger mode was accepted" >&2; exit 1; }

echo "rollback: all tests passed"
