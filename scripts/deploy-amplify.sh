#!/usr/bin/env bash
# Publishes dist/ to Amplify Hosting (deployment without Git) and waits for the result.
# Usage, after `pnpm build`: AMPLIFY_APP_ID=<id> bash scripts/deploy-amplify.sh
set -euo pipefail
: "${AMPLIFY_APP_ID:?set AMPLIFY_APP_ID}"
app=(--app-id "$AMPLIFY_APP_ID" --branch-name main)

zip="$(mktemp -d)/site.zip"
(cd dist && python3 -m zipfile -c "$zip" ./*)

created=$(aws amplify create-deployment "${app[@]}" --query '[jobId,zipUploadUrl]' --output text)
read -r job url <<<"$created"
curl -sSf --upload-file "$zip" "$url"
aws amplify start-deployment "${app[@]}" --job-id "$job" >/dev/null

for _ in $(seq 60); do
  status=$(aws amplify get-job "${app[@]}" --job-id "$job" --query job.summary.status --output text)
  case $status in
    SUCCEED) echo "Deployed (job $job)"; exit 0 ;;
    FAILED | CANCELLED) echo "Amplify job $job: $status" >&2; exit 1 ;;
  esac
  sleep 5
done
echo "Timed out waiting for Amplify job $job" >&2
exit 1
