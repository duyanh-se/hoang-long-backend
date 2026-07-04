from __future__ import annotations

import getpass
import sys
import time
from dataclasses import dataclass

import paramiko

HOST = "103.252.93.154"
USER = "root"
APP_DIR = "/var/www/hoang-long-backend"
APP_NAME = "hoang-long-backend"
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


def seed(client: paramiko.SSHClient) -> None:
    seed_script = f"""
set -euo pipefail
cd {APP_DIR}
if [ ! -f .env ]; then
  echo ".env not found in {APP_DIR}"
  exit 1
fi
npx prisma db seed
pm2 restart {APP_NAME} --update-env
pm2 status
for attempt in $(seq 1 20); do
    if curl -fsS http://127.0.0.1:{APP_PORT}/ >/dev/null 2>&1; then
        break
    fi
    sleep 1
done
node - <<'NODE'
const http = require('http');
http.get('http://127.0.0.1:{APP_PORT}/products?limit=20', (res) => {{
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {{
    console.log('API status:', res.statusCode);
    try {{
      const parsed = JSON.parse(data);
      console.log('Products:', parsed.total ?? parsed.items?.length ?? 'unknown');
    }} catch {{
      console.log(data.slice(0, 500));
    }}
  }});
}}).on('error', (error) => {{
  console.error(error.message);
  process.exitCode = 1;
}});
NODE
"""
    run(client, f"bash -lc {shell_quote(seed_script)}", timeout=600)


def main() -> None:
    client = connect()
    try:
        seed(client)
        print("\nSeed completed.")
        print(f"Products API: http://{HOST}:{APP_PORT}/products")
    finally:
        client.close()


if __name__ == "__main__":
    main()
