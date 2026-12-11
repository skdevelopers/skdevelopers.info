#!/usr/bin/env bash
# Build and run ONLY the private staging website on an audited Callify VPS.
# Does not modify Virtualmin, port 80/443, existing containers or production routing.
set -Eeuo pipefail
umask 077

release_sha="$(printenv RELEASE_SHA || true)"
if [[ ! "$release_sha" =~ ^[0-9a-f]{40}$ ]]; then
  echo "REFUSED: supply exact full CI-verified commit with RELEASE_SHA=<40-character-sha>" >&2
  exit 2
fi

repo_root="$(cd -- "$(dirname -- "$0")/../.." && pwd)"
cd "$repo_root"

expected_repo="skdevelopers/skdevelopers.info"
origin="$(git remote get-url origin)"
if [[ "$origin" != *"$expected_repo"* ]]; then
  echo "REFUSED: origin is not the expected website repository" >&2
  exit 2
fi
if [[ "$(git rev-parse HEAD)" != "$release_sha" ]]; then
  echo "REFUSED: local HEAD does not match requested, verified release commit" >&2
  exit 2
fi
if [[ -n "$(git status --porcelain)" ]]; then
  echo "REFUSED: repository has uncommitted changes" >&2
  exit 2
fi

bash infra/callify/preflight.sh

available_mib="$(awk '/MemAvailable:/{print int($2/1024)}' /proc/meminfo)"
if (( available_mib < 2048 )); then
  echo "REFUSED: less than 2 GiB available host memory. Protect Callify services." >&2
  exit 3
fi

free_kib="$(df -Pk "$repo_root" | awk 'END {print $4}')"
if (( free_kib < 3145728 )); then
  echo "REFUSED: less than 3 GiB free space. Protect existing workloads." >&2
  exit 3
fi

if ss -H -ltn '( sport = :3081 )' | grep -q .; then
  existing="$(docker ps --format '{{.Names}}' --filter 'name=^/skdevelopers_staging$')"
  if [[ "$existing" != "skdevelopers_staging" ]]; then
    echo "REFUSED: TCP 3081 is occupied by another process; no changes made." >&2
    exit 3
  fi
fi

export STAGING_IMAGE_TAG="$release_sha"
docker compose --profile staging config --quiet
docker compose --profile staging build skdevelopers-staging
docker compose --profile staging up -d --no-deps --no-build skdevelopers-staging

echo "===== STAGING HEALTH ====="
healthy=0
for attempt in $(seq 1 30); do
  if curl --max-time 4 -fsS http://127.0.0.1:3081/api/health >/dev/null; then
    healthy=1
    break
  fi
  sleep 2
done
if (( healthy != 1 )); then
  echo "STAGING FAILED. Review: docker logs skdevelopers_staging" >&2
  exit 5
fi

curl --max-time 5 -fsSI http://127.0.0.1:3081/ | head -12
curl --max-time 5 -fsS http://127.0.0.1:3081/sitemap.xml >/dev/null
curl --max-time 5 -fsS http://127.0.0.1:3081/robots.txt >/dev/null

echo "PASS: private staging available only at http://127.0.0.1:3081."
echo "No Virtualmin, SSL, DNS, email or Callify changes performed."
