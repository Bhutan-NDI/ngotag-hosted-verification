#!/usr/bin/env bash

# Records what was deployed in the private deployment manifest (the release
# ledger). The record is written only after the site is uploaded and the GitHub
# Release is published, and only if the reviewed part of the manifest is
# unchanged since this deployment validated it.
#
# Environment:
#   GH_TOKEN, CONFIG_REPOSITORY, CONFIG_PATH, VALIDATED_MANIFEST (file),
#   DEPLOYED_RECORD (file with the JSON object for .release.deployed), ENVIRONMENT,
#   LEDGER_MODE (deploy by default, or rollback; see ledger-update.sh)

set -euo pipefail

: "${GH_TOKEN:?}" "${CONFIG_REPOSITORY:?}" "${CONFIG_PATH:?}" "${VALIDATED_MANIFEST:?}" \
  "${DEPLOYED_RECORD:?}" "${ENVIRONMENT:?}"

mode=${LEDGER_MODE:-deploy}
# The ledger (the deployed release and its history) changes with every deployment; the rest of the manifest is reviewed.
expected_request=$(jq -cS 'del(.release.deployed, .release.history)' "$VALIDATED_MANIFEST")
release=$(jq -er '.github_release' "$DEPLOYED_RECORD")
if [ "$mode" = rollback ]; then summary="record $ENVIRONMENT rollback to $release"; else summary="record $ENVIRONMENT release $release"; fi
scratch=${RUNNER_TEMP:-$(mktemp -d)}

for attempt in 1 2 3; do
  current=$(gh api "repos/$CONFIG_REPOSITORY/contents/$CONFIG_PATH?ref=main")
  current_sha=$(jq -r '.sha' <<<"$current")
  current_config=$(jq -r '.content' <<<"$current" | base64 --decode)
  test "$(jq -cS 'del(.release.deployed, .release.history)' <<<"$current_config")" = "$expected_request" || {
    echo "the deployment manifest changed after this deployment started; refusing to overwrite its ledger" >&2
    exit 1
  }
  printf '%s\n' "$current_config" > "$scratch/current-manifest.json"
  updated=$(sh "$(dirname "$0")/ledger-update.sh" "$scratch/current-manifest.json" "$DEPLOYED_RECORD" "$mode") || {
    echo "could not record the $mode in the ledger" >&2
    exit 1
  }
  if printf '%s\n' "$updated" | base64 | tr -d '\n' > "$scratch/ledger-content" &&
    gh api --method PUT "repos/$CONFIG_REPOSITORY/contents/$CONFIG_PATH" \
      -f message="chore(hosted-verification): $summary" \
      -F content=@"$scratch/ledger-content" -f sha="$current_sha" -f branch=main >/dev/null; then
    rm -f "$scratch/ledger-content"
    echo "Recorded the deployment in the private ledger"
    exit 0
  fi
  echo "warning: ledger update conflicted with another commit; retrying ($attempt/3)" >&2
  sleep $((attempt * 5))
done
echo "could not record the deployment in the private ledger; reconcile it manually" >&2
exit 1
