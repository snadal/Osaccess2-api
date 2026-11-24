#!/bin/bash
# Publish the origin version on this machine.
# Build before stopping. The script exits at the first failed step.
# OSAdmin is checked before the running process is stopped.
# Stopping the process drops in-flight HTTP requests.
# Tenant databases are not in .env; OSAdmin is the dependency that must answer.
set -euo pipefail

cd "$(dirname "$0")"

if [[ ! -f .env ]]; then
  echo "missing .env next to this script" >&2
  exit 1
fi

# Clave de configuración: entorno, si no .env, si no el valor por defecto. Si falta, para.
setting() {
  local key="$1"
  local fallback="${2-__unset__}"
  if [[ -n "${!key+x}" && -n "${!key}" ]]; then
    printf '%s' "${!key}"
    return
  fi
  local from_file
  from_file="$(file_value "$key")"
  if [[ -n "$from_file" ]]; then
    printf '%s' "$from_file"
    return
  fi
  if [[ "$fallback" != "__unset__" ]]; then
    printf '%s' "$fallback"
    return
  fi
  echo "missing $key in .env" >&2
  exit 1
}

# Lee una clave de .env. Quita espacios y comillas. No exporta nada.
file_value() {
  local key="$1"
  local line value
  line="$(grep -E "^[[:space:]]*(export[[:space:]]+)?${key}=" .env | tail -n 1 || true)"
  line="${line%$'\r'}"
  value="${line#*=}"
  value="${value#"${value%%[![:space:]]*}"}"
  value="${value%"${value##*[![:space:]]}"}"
  if [[ ${#value} -ge 2 && "$value" == \"*\" && "$value" == *\" ]]; then
    value="${value:1:${#value}-2}"
  elif [[ ${#value} -ge 2 && "$value" == \'*\' && "$value" == *\' ]]; then
    value="${value:1:${#value}-2}"
  fi
  printf '%s' "$value"
}

# Escribe un paso en pantalla con el prefijo launch-new-version.
say() {
  echo "launch-new-version: $*"
}

# URL base de OSAdmin: local o production según OSADMIN_SERVICE_ENV.
osadmin_base() {
  local mode
  mode="$(setting OSADMIN_SERVICE_ENV production)"
  if [[ "$mode" == "local" ]]; then
    setting OSADMIN_SERVICE_URL_LOCAL "http://localhost:56210"
  else
    setting OSADMIN_SERVICE_URL_PRODUCTION "https://api.osadmin.cloud"
  fi
}

# Pide /health a OSAdmin. Si no contesta, para y no tumba el proceso.
check_osadmin() {
  local base="$1"
  local code
  if ! command -v curl >/dev/null 2>&1; then
    echo "curl is required to check OSAdmin" >&2
    exit 1
  fi
  code="$(curl -sS -m 5 -o /dev/null -w '%{http_code}' "${base%/}/health" || true)"
  if [[ -z "$code" || "$code" == "000" ]]; then
    echo "OSAdmin did not answer at ${base}" >&2
    exit 1
  fi
  say "OSAdmin answered ${code} at ${base}"
}

trap 'echo "launch-new-version: stopped at line $LINENO" >&2' ERR

say "found .env"

# Solo cambios trackeados. .env está en .gitignore: no se toca y Git no corta el script.
stashed=0
if [[ -n "$(git status --porcelain --untracked-files=no)" ]]; then
  git stash push --message "launch-new-version"
  stashed=1
  say "stashed local changes"
else
  say "working tree clean"
fi

git pull --ff-only
say "pulled $(git rev-parse --short HEAD)"

if [[ "$stashed" -eq 1 ]]; then
  git stash pop
  say "restored local changes"
fi

npm i
npm run build
if [[ ! -f dist/main.js ]]; then
  echo "dist/main.js missing after build" >&2
  exit 1
fi
say "built dist/main.js"

check_osadmin "$(osadmin_base)"
say "OSAdmin check passed"

if pm2 describe osaccess2-api >/dev/null 2>&1; then
  pm2 stop osaccess2-api
  pm2 delete osaccess2-api
  say "stopped osaccess2-api"
else
  say "osaccess2-api was not running"
fi

pm2 start dist/main.js --name osaccess2-api
say "pm2 started osaccess2-api"

http_port="$(setting PORT 56220)"

ready=0
for _ in $(seq 1 30); do
  if curl -fsS -m 2 "http://127.0.0.1:${http_port}/health" >/dev/null; then
    ready=1
    break
  fi
  sleep 1
done
if [[ "$ready" -ne 1 ]]; then
  echo "process started but /health did not answer on 127.0.0.1:${http_port}" >&2
  exit 1
fi
say "health answered on 127.0.0.1:${http_port}"

pm2 save
say "pm2 saved"
say "following logs"
exec pm2 logs osaccess2-api
