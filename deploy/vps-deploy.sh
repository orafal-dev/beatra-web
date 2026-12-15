#!/usr/bin/env bash
# Pull origin/main, rebuild Next, restart beatra-web. Run on the VPS.
set -euo pipefail

ROOT=/home/ubuntu/beatra-web
cd "$ROOT"
mkdir -p "${ROOT}/data/logs"

exec > >(tee -a "${ROOT}/data/logs/deploy.log") 2>&1
echo "----- $(date -Is) beatra-web deploy start -----"

exec 9>"${ROOT}/data/deploy.lock"
if ! flock -w 600 9; then
  echo "Another deploy held the lock"
  exit 1
fi

export GIT_TERMINAL_PROMPT=0
git fetch origin main
target=$(git rev-parse --short origin/main)
echo "Deploying ${target}"

for path in .env .env.local; do
  if git cat-file -e "origin/main:${path}" 2>/dev/null; then
    echo "Refusing to deploy: ${path} is tracked on main"
    exit 1
  fi
done

test -f "${ROOT}/.env.local"

git reset --hard origin/main

if ! npm ci; then
  echo "npm ci failed — restarting previous build"
  sudo -n systemctl restart beatra-web || true
  exit 1
fi

if ! npm run build; then
  echo "Build failed — restarting previous build"
  sudo -n systemctl restart beatra-web || true
  exit 1
fi

sudo -n systemctl restart beatra-web
for _ in $(seq 1 30); do
  if ss -ltn | grep -q '127.0.0.1:3004'; then
    systemctl is-active beatra-web
    echo "----- deploy ok ${target} -----"
    exit 0
  fi
  sleep 1
done

echo "beatra-web did not listen on 3004 in time"
systemctl --no-pager -l status beatra-web || true
exit 1
