#!/usr/bin/env bash
# Read-only host audit. No services, DNS, firewall or Virtualmin configuration are changed.
set -Eeuo pipefail
umask 077

expected_host="$(printenv SK_CALLIFY_HOST || printf 'ns1.skdevelopers.info')"
actual_host="$(hostname -f)"
if [[ "$actual_host" != "$expected_host" ]]; then
  printf 'REFUSED: expected host %s but connected to %s\n' "$expected_host" "$actual_host" >&2
  exit 2
fi

echo "===== HOST ====="
hostname -f
uname -srmo
free -h
df -h /

echo "===== EXISTING SERVICES (READ ONLY) ====="
command -v docker >/dev/null || { echo "Docker not installed"; exit 3; }
docker version --format 'Client={{.Client.Version}} Server={{.Server.Version}}'
docker compose version
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'

echo "===== TCP LISTENERS ====="
ss -ltn | grep -E '(^State|:(80|443|3080|3081)\b)' || true

echo "===== VIRTUALMIN / WEB SERVER ====="
if command -v virtualmin >/dev/null; then echo 'Virtualmin CLI present'; else echo 'Virtualmin CLI not in PATH'; fi
if command -v apachectl >/dev/null; then apachectl -t 2>&1 || true; fi
if command -v nginx >/dev/null; then nginx -t 2>&1 || true; fi

echo "===== DNS ====="
for domain in skdevelopers.info ns1.skdevelopers.info; do
  echo "--- $domain ---"
  getent ahostsv4 "$domain" | head -3 || true
done

echo "===== EXIT ====="
echo "Read-only audit complete. No deployment or proxy cutover performed."
