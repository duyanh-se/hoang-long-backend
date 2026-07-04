from __future__ import annotations

import getpass
import sys
import time
from dataclasses import dataclass

import paramiko

HOST = "103.252.93.154"
USER = "root"
REPO_URL = "https://github.com/duyanh-se/hoang-long-backend.git"
APP_DIR = "/var/www/hoang-long-backend"
APP_NAME = "hoang-long-backend"
DB_NAME = "hoang_long_db"
DB_USER = "hoang_long_user"
DB_PASSWORD = "HoangLongDb_2026_Strong"
APP_PORT = 3000


@dataclass
class CommandResult:
    exit_code: int
    stdout: str
    stderr: str


def connect() -> paramiko.SSHClient:
    password = getpass.getpass(f"SSH password for {USER}@{HOST}: ")
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(
        hostname=HOST,
        username=USER,
        password=password,
        look_for_keys=False,
        allow_agent=False,
        timeout=30,
    )
    return client


def run(client: paramiko.SSHClient, command: str, *, timeout: int | None = None) -> CommandResult:
    display_command = command if len(command) <= 180 else f"{command[:180]}..."
    print(f"\n$ {display_command}", flush=True)
    stdin, stdout, stderr = client.exec_command(command, timeout=timeout, get_pty=True)
    del stdin

    out_chunks: list[str] = []
    err_chunks: list[str] = []

    while not stdout.channel.exit_status_ready():
        if stdout.channel.recv_ready():
            data = stdout.channel.recv(4096).decode("utf-8", errors="replace")
            out_chunks.append(data)
            print(data, end="", flush=True)
        if stdout.channel.recv_stderr_ready():
            data = stdout.channel.recv_stderr(4096).decode("utf-8", errors="replace")
            err_chunks.append(data)
            print(data, end="", flush=True)
        time.sleep(0.1)

    while stdout.channel.recv_ready():
        data = stdout.channel.recv(4096).decode("utf-8", errors="replace")
        out_chunks.append(data)
        print(data, end="", flush=True)

    while stdout.channel.recv_stderr_ready():
        data = stdout.channel.recv_stderr(4096).decode("utf-8", errors="replace")
        err_chunks.append(data)
        print(data, end="", flush=True)

    exit_code = stdout.channel.recv_exit_status()
    result = CommandResult(exit_code, "".join(out_chunks), "".join(err_chunks))

    if exit_code != 0:
        print(f"\nCommand failed with exit code {exit_code}", file=sys.stderr)
        raise RuntimeError("Remote command failed")

    return result


def shell_quote(value: str) -> str:
    return "'" + value.replace("'", "'\\''") + "'"


def deploy(client: paramiko.SSHClient) -> None:
    database_url = f"postgresql://{DB_USER}:{DB_PASSWORD}@localhost:5432/{DB_NAME}?schema=public"
    env_content = f"DATABASE_URL={database_url}\nPORT={APP_PORT}\n"

    setup_script = f"""
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

apt-get update
apt-get upgrade -y
apt-get install -y ca-certificates curl gnupg git build-essential openssl postgresql postgresql-contrib

if ! command -v node >/dev/null 2>&1 || ! node -v | grep -Eq '^v(20|22)\\.'; then
  mkdir -p /etc/apt/keyrings
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg
  echo 'deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_20.x nodistro main' > /etc/apt/sources.list.d/nodesource.list
  apt-get update
  apt-get install -y nodejs
fi

npm install -g pm2
systemctl enable --now postgresql

runuser -u postgres -- psql -tc "SELECT 1 FROM pg_roles WHERE rolname = '{DB_USER}'" | grep -q 1 || runuser -u postgres -- psql -c "CREATE USER {DB_USER} WITH PASSWORD '{DB_PASSWORD}';"
runuser -u postgres -- psql -tc "SELECT 1 FROM pg_database WHERE datname = '{DB_NAME}'" | grep -q 1 || runuser -u postgres -- createdb -O {DB_USER} {DB_NAME}
runuser -u postgres -- psql -d {DB_NAME} -c "GRANT ALL PRIVILEGES ON DATABASE {DB_NAME} TO {DB_USER};"

mkdir -p /var/www
if [ ! -d {APP_DIR}/.git ]; then
  rm -rf {APP_DIR}
  git clone {REPO_URL} {APP_DIR}
else
  git -C {APP_DIR} fetch origin main
  git -C {APP_DIR} reset --hard origin/main
fi

cat > {APP_DIR}/.env <<'ENV_FILE'
{env_content}ENV_FILE

cd {APP_DIR}
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
START_FILE=$(find dist -type f -name main.js | sort | head -n 1)
if [ -z "$START_FILE" ]; then
    echo "Cannot find built NestJS entry file main.js under dist"
    find dist -maxdepth 4 -type f | sort
    exit 1
fi
pm2 delete {APP_NAME} >/dev/null 2>&1 || true
pm2 start "$START_FILE" --name {APP_NAME} --update-env
pm2 save
pm2 startup systemd -u root --hp /root >/tmp/pm2-startup.log 2>&1 || true

ufw allow OpenSSH >/dev/null 2>&1 || true
ufw allow {APP_PORT}/tcp >/dev/null 2>&1 || true

pm2 status
curl -fsS http://127.0.0.1:{APP_PORT}/ || true
"""

    run(client, f"bash -lc {shell_quote(setup_script)}", timeout=1800)


def main() -> None:
    client = connect()
    try:
        deploy(client)
        print("\nDeploy completed.")
        print(f"Backend URL: http://{HOST}:{APP_PORT}")
        print(f"Swagger URL: http://{HOST}:{APP_PORT}/api/docs")
    finally:
        client.close()


if __name__ == "__main__":
    main()
