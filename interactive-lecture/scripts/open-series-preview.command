#!/bin/zsh
# Open only the two isolated local editions. The regular classroom stays on its own port.
set -eu
umask 077
cd "${0:A:h}/.."
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
export INQUIRY_PORT="${INQUIRY_PORT:-8793}"
if [[ "$INQUIRY_PORT" != <1-65535> || "$INQUIRY_PORT" = 0* ]]; then
  echo '请指定 1 至 65535 之间的本机端口。'
  exit 1
fi
site="$PWD/../work/lecture-upgrade/series/site"
base="http://127.0.0.1:$INQUIRY_PORT"
thermal="$base/?menu=thermodynamics&chapter=1"
special="$base/?menu=special"

series_ready() {
  [[ -s "$site/index.html" && -s "$site/slides.html" && -s "$site/weblec/sp5/inquiry/audio.wav" &&
     -s "$site/thermodynamics/book-practice.js" && -s "$site/thermodynamics/book-print.js" &&
     -s "$site/thermodynamics/book-diagram.js" && -s "$site/weblec/td-c01-s04/inquiry/p11-4-figure-model.svg" &&
     -s "$site/weblec/td-c04-s06/pronunciation.wav" ]] &&
  curl -fs --noproxy '*' --max-time 3 "$base/" | cmp -s - "$site/index.html" &&
  curl -fs --noproxy '*' --max-time 3 "$base/slides.html" | cmp -s - "$site/slides.html" &&
  curl -fs --noproxy '*' --max-time 3 "$base/weblec/courses_special.json" | cmp -s - "$site/weblec/courses_special.json" &&
  curl -fs --noproxy '*' --max-time 3 "$base/thermodynamics/course.json" | cmp -s - "$site/thermodynamics/course.json" &&
  curl -fs --noproxy '*' --max-time 3 "$base/thermodynamics/book-diagram.js" | cmp -s - "$site/thermodynamics/book-diagram.js" &&
  curl -fs --noproxy '*' --max-time 3 "$base/api/classroom/session" -o /dev/null
}
series_open() {
  echo "热力学　$thermal"
  echo "专题　$special"
  echo '本机预览使用临时班级数据库。继续学习请使用相同的浏览器与地址。'
  if [[ "${INQUIRY_NO_OPEN:-0}" != 1 ]]; then
    open "$thermal" "$special" || echo '请在浏览器中打开上面的两个地址。'
  fi
}
if series_ready; then
  series_open
  exit 0
fi
if ! command -v node >/dev/null; then
  echo '找不到 Node.js。请检查本机课堂的 Node.js 运行环境。'
  exit 1
fi
if curl -s --noproxy '*' --max-time 2 "$base/" -o /dev/null; then
  echo "端口 $INQUIRY_PORT 上已有其他网站。请设置 INQUIRY_PORT 后重新启动。"
  exit 1
fi
if [[ ! -s "$site/index.html" || ! -s "$site/slides.html" || ! -s "$site/weblec/td-c04-s06/audio.mp3" ||
      ! -s "$site/thermodynamics/book-practice.js" || ! -s "$site/thermodynamics/book-print.js" ||
      ! -s "$site/thermodynamics/book-diagram.js" || ! -s "$site/weblec/td-c01-s04/inquiry/p11-4-figure-model.svg" ||
      ! -s "$site/weblec/td-c04-s06/pronunciation.wav" || ! -s "$site/../evidence/pronunciation.json" ||
      ! -s "$site/weblec/sp5/inquiry/audio.wav" || ! -s "$site/weblec/sp5/inquiry/p9-0-airy-curve.svg" ]]; then
  echo '首次构建两套课程的本机预览，请保留本机原有录音包。'
  node scripts/preview-series.mjs --build
else
  for model in src/components/lecture/inquiry/*(.N) scripts/prepare-inquiry-companions.mjs scripts/inquiry-pronunciation.json; do
    if [[ "$model" -nt "$site/index.html" ]]; then
      echo '本机课件已修改，正在更新独立预览。'
      node scripts/preview-series.mjs --code
      break
    fi
  done
fi
echo '请保持这个终端窗口打开。按 Control+C 可以停止本机预览。'
node scripts/preview-series.mjs --serve &
preview_pid=$!
trap 'kill -TERM "$preview_pid" 2>/dev/null || true' HUP INT TERM
for attempt in {1..80}; do
  if ! kill -0 "$preview_pid" 2>/dev/null; then
    echo "启动失败，请检查上面的提示和端口 $INQUIRY_PORT。"
    wait "$preview_pid" || true
    exit 1
  fi
  if series_ready; then
    series_open
    wait "$preview_pid"
    exit 0
  fi
  sleep 0.2
done
echo '站点未能就绪，请检查上面的错误。'
kill -TERM "$preview_pid" 2>/dev/null || true
exit 1

