#!/bin/zsh
# Open the local course on a stable origin so the same browser can resume notes.
set -eu
umask 077
cd "${0:A:h}/.."
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
export CLASSROOM_HOST=127.0.0.1 CLASSROOM_PORT="${THERMODYNAMICS_PORT:-8788}"
export CLASSROOM_SITE_DIR="$PWD/dist" CLASSROOM_DB=:memory:
if [[ "$CLASSROOM_PORT" != <1-65535> ]]; then
  echo '请指定 1 至 65535 之间的本机端口。'
  exit 1
fi
base="http://$CLASSROOM_HOST:$CLASSROOM_PORT"
course_url="$base/?menu=thermodynamics&chapter=1"
if [[ ! -s dist/thermodynamics/course.json || ! -s dist/index.html || ! -s dist/weblec/td-c01-s01/audio.mp3 ]]; then
  echo '找不到完整的本机网站。请先在 interactive-lecture 目录运行 npm run build:thermodynamics。'
  exit 1
fi

thermodynamics_ready() {
  curl -fsS --noproxy '*' --max-time 3 "$base/" 2>/dev/null | cmp -s - dist/index.html &&
    curl -fsS --noproxy '*' --max-time 3 "$base/thermodynamics/course.json" 2>/dev/null | cmp -s - dist/thermodynamics/course.json &&
    curl -fs --noproxy '*' --max-time 3 "$base/api/classroom/session" -o /dev/null
}
thermodynamics_open() {
  echo "热力学课程已就绪　$course_url"
  if [[ "${THERMODYNAMICS_NO_OPEN:-0}" != 1 ]]; then
    open "$course_url" || echo '请用常用浏览器打开上面的地址。'
  fi
}
if thermodynamics_ready; then
  thermodynamics_open
  exit 0
fi
if ! command -v node >/dev/null; then
  echo '请先安装 Node.js 24 或更新的兼容版本。'
  exit 1
fi
echo '启动热力学本机课堂。请保留这个终端窗口，按 Control+C 停止。'
echo '学习笔记、进度和自测保存在当前浏览器。此预览使用临时班级数据库。'
node server/main.mjs &
server_pid=$!
trap 'kill -TERM "$server_pid" 2>/dev/null || true' HUP INT TERM
for attempt in {1..60}; do
  if ! kill -0 "$server_pid" 2>/dev/null; then
    echo "启动失败。请检查上面的错误和 $CLASSROOM_PORT 端口占用情况。"
    wait "$server_pid" || true
    exit 1
  fi
  if thermodynamics_ready; then
    thermodynamics_open
    wait "$server_pid"
    exit 0
  fi
  sleep 0.2
done
echo '课程站点未能就绪，请查看上面的错误。'
kill -TERM "$server_pid" 2>/dev/null || true
exit 1
