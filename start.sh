#!/usr/bin/env bash
# 好友私服。部署包内含 Linux 运行时，源码目录首次启动时自动构建。
set -euo pipefail
umask 077
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
root=$PWD
export PORT=${PORT:-8080} HOST=${HOST:-0.0.0.0} DATA_DIR=${DATA_DIR:-"$root/private-data"}
state="$root/.private-run"
mkdir -p "$state" "$DATA_DIR"
pidfile="$state/server.pid"
log="$state/server.log"
entry="$root/app/server.cjs"
[[ -f "$entry" ]] || entry="$root/agot-bg-game-server/dist/private/server.cjs"
running() {
  [[ -f "$pidfile" ]] && read -r pid < "$pidfile" && [[ "$pid" =~ ^[1-9][0-9]*$ ]] &&
    kill -0 "$pid" 2>/dev/null && {
      [[ ! -d /proc ]] || grep -zFqx -- "$entry" "/proc/$pid/cmdline" 2>/dev/null
    }
}
stop() {
  if running; then
    kill -TERM "$pid"
    for ((i=0; i<100; i++)); do
      running || break
      sleep .1
    done
    if running; then echo "停止超时，请检查 $log" >&2; exit 1; fi
  fi
  rm -f "$pidfile"
  echo "私服已停止。"
}
case "${1:-start}" in
  stop) stop; exit ;;
  restart) stop ;;
  status) if running; then echo "私服运行中，进程号 $pid"; else echo "私服未运行。"; exit 1; fi; exit ;;
  logs) tail -n 80 -f "$log"; exit ;;
  start|foreground) ;;
  *) echo "用法：bash start.sh [start|stop|restart|status|logs|foreground]" >&2; exit 2 ;;
esac
if running; then echo "私服已启动，进程号 $pid"; exit 0; fi
[[ "$PORT" =~ ^[1-9][0-9]{0,4}$ && "$PORT" -le 65535 ]] || { echo "端口应为 1 至 65535。" >&2; exit 2; }

node_bin=node
if ! command -v node >/dev/null || ! node -e 'process.exit(+process.versions.node.split(".")[0] >= 18 ? 0 : 1)'; then
  case "$(uname -s)-$(uname -m)" in
    Linux-x86_64) arch=x64; sha=041b90ba23e6cdf953295aa9eb437e4eba1e161eb492d52b63c1860ae428a463 ;;
    Linux-aarch64|Linux-arm64) arch=arm64; sha=c43161714546e5d65752727747aa2cec49248b03429bc26d406a8c1b097cee85 ;;
    *) echo "此平台请先安装 Node.js 18 或更高版本。" >&2; exit 1 ;;
  esac
  node_bin="$root/runtime/node-$arch"
  if [[ ! -x "$node_bin" ]]; then
    export PATH="$state/node/bin:$PATH"
    if [[ ! -x "$state/node/bin/node" ]]; then
      echo "正在下载本地 Node.js 运行时…"
      curl -fLsS --retry 3 "https://nodejs.org/dist/v22.24.0/node-v22.24.0-linux-$arch.tar.gz" -o "$state/node.tar.gz"
      echo "$sha  $state/node.tar.gz" | sha256sum -c -
      mkdir -p "$state/node"
      tar -xzf "$state/node.tar.gz" -C "$state/node" --strip-components=1
      rm "$state/node.tar.gz"
    fi
    node_bin="$state/node/bin/node"
  fi
fi

if [[ "$entry" != "$root/app/server.cjs" ]]; then
  (
    cd "$root/agot-bg-game-server"
    if [[ ! -f "$entry" || ! -e dist/private/web/game.html || ! -e "$state/built" ]] ||
       [[ -n "$(find src data public private package.json yarn.lock tsconfig.json webpack.private.js -newer "$state/built" -print -quit)" ]]; then
      if ! command -v yarn >/dev/null || [[ "$(yarn --version)" != 1.* ]]; then
        npm install --no-audit --no-fund --prefix "$state/tools" yarn@1.22.22
        export PATH="$state/tools/node_modules/.bin:$PATH"
      fi
      yarn install --frozen-lockfile --ignore-scripts --non-interactive --ignore-engines
      yarn build-private
      touch "$state/built"
    fi
  )
fi

if [[ ${1:-} == foreground ]]; then exec "$node_bin" "$entry"; fi
nohup "$node_bin" "$entry" >> "$log" 2>&1 </dev/null &
pid=$!
echo "$pid" > "$pidfile"
# Only report success when this process is listening and its web entry responds.
if ! "$node_bin" -e '
  const host = {"0.0.0.0":"127.0.0.1", "::":"::1"}[process.env.HOST] || process.env.HOST;
  const end = Date.now() + 30000;
  function check() {
    require("http").get({host, port:process.env.PORT, path:"/health",timeout:1500}, res => {
      res.resume(); process.exit(res.statusCode === 200 && res.headers["x-ravens-pid"] === process.argv[1] ? 0 : 1);
    }).on("timeout",function(){this.destroy()}).on("error",()=>{
      if (Date.now()>end) process.exit(1);
      try {process.kill(Number(process.argv[1]),0)} catch {process.exit(1)}
      setTimeout(check,200);
    });
  }
  check()' "$pid" || ! running; then
  echo "启动失败，请检查端口和运行环境。" >&2
  tail -n 15 "$log" >&2
  exit 1
fi
echo "私服已启动。浏览器访问 http://服务器地址:$PORT/ ，创建房间后分享邀请链接。"
echo "存档目录 $DATA_DIR"
