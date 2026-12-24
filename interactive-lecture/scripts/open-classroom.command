#!/bin/zsh
# Run the local classroom in its own Terminal, independent of the editor.
set -eu
umask 077
cd "${0:A:h}/../.."
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
export CLASSROOM_HOST=127.0.0.1 CLASSROOM_PORT=8787
export CLASSROOM_DB="$PWD/work/classroom/demo.sqlite"
export CLASSROOM_SITE_DIR="$PWD/work/classroom/lesson-site"
url="http://$CLASSROOM_HOST:$CLASSROOM_PORT"

if [[ ! -s "$CLASSROOM_DB" || ! -s "$CLASSROOM_SITE_DIR/index.html" ]]; then
  echo '找不到原有演示数据库或网站文件，请检查 work/classroom 下的 demo.sqlite 和 lesson-site。'
  exit 1
fi

classroom_ready() {
  curl -fsS --noproxy '*' --max-time 2 "$url/" 2>/dev/null | cmp -s - "$CLASSROOM_SITE_DIR/index.html" &&
    curl -fs --noproxy '*' --max-time 2 "$url/api/classroom/session" -o /dev/null
}

if classroom_ready; then
  echo "物含妙理已在运行，直接访问 $url/"
  open "$url/"
  exit 0
fi
if ! command -v node >/dev/null; then
  echo '请安装 Node.js 24 LTS 后重试。'
  exit 1
fi

echo "正在启动物含妙理  $url/"
echo '上课期间请保留这个窗口，可以最小化。按 Control+C 停止服务。'
node interactive-lecture/server/main.mjs &
server_pid=$!
trap 'kill -TERM "$server_pid" 2>/dev/null || true' HUP INT TERM
for attempt in {1..60}; do
  if ! kill -0 "$server_pid" 2>/dev/null; then
    echo '启动失败。请查看上面的错误信息，并检查 8787 端口是否已被占用。'
    wait "$server_pid"
    exit 1
  fi
  if classroom_ready; then
    echo "课程首页和后台均已就绪  $url/"
    open "$url/" || echo "请在浏览器中访问 $url/"
    wait "$server_pid"
    exit 0
  fi
  sleep 0.2
done
echo '课程服务未能就绪，请检查上方提示。'
kill -TERM "$server_pid" 2>/dev/null || true
exit 1
