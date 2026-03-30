#!/usr/bin/env bash
# GitHub'da godgive.us reposunu oluşturur (yoksa) ve main dalını push eder.
# Kullanım:
#   export GITHUB_TOKEN=ghp_xxxxxxxx   # classic PAT: scope "repo"
#   bash scripts/github-create-and-push.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

REPO_NAME="godgive.us"
REMOTE_URL="git@github.com:LapushBaby/${REPO_NAME}.git"

if [[ -z "${GITHUB_TOKEN:-}" ]]; then
  echo "GITHUB_TOKEN tanımlı değil."
  echo "GitHub → Settings → Developer settings → Personal access tokens → repo yetkili token oluşturun."
  echo "Sonra: export GITHUB_TOKEN=ghp_... && bash scripts/github-create-and-push.sh"
  exit 1
fi

HTTP=$(curl -s -o /tmp/gh-repo-create.json -w "%{http_code}" -X POST \
  -H "Authorization: Bearer ${GITHUB_TOKEN}" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  https://api.github.com/user/repos \
  -d "{\"name\":\"${REPO_NAME}\",\"private\":false,\"auto_init\":false}")

if [[ "$HTTP" == "201" ]]; then
  echo "Repo oluşturuldu: https://github.com/LapushBaby/${REPO_NAME}"
elif [[ "$HTTP" == "422" ]]; then
  echo "Repo zaten var veya isim çakışması (422). Push deneniyor…"
else
  echo "Repo oluşturma HTTP $HTTP"
  cat /tmp/gh-repo-create.json
  exit 1
fi

git remote remove origin 2>/dev/null || true
git remote add origin "$REMOTE_URL"

echo "Push: $REMOTE_URL"
git push -u origin main

echo "Tamam: https://github.com/LapushBaby/${REPO_NAME}"
