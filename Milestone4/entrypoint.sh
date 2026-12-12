#!/bin/sh
set -eu
if [ "${AI_MODE:-auto}" = auto ]; then
  gpu=$(nvidia-smi --query-gpu=memory.total --format=csv,noheader,nounits 2>/dev/null | head -1 || true)
  ram=$(awk '/MemTotal/{print int($2/1024)}' /proc/meminfo)
  if [ -r /sys/fs/cgroup/memory.max ]; then
    limit=$(cat /sys/fs/cgroup/memory.max)
    if [ "$limit" != max ]; then limit=$((limit/1048576)); [ "$limit" -ge "$ram" ] || ram=$limit; fi
  fi
  if [ "${gpu:-0}" -ge 12288 ]; then AI_MODE=full
  elif [ "${gpu:-0}" -ge 4096 ] || [ "$ram" -ge 15360 ]; then AI_MODE=lite
  else AI_MODE=off; fi
fi
export AI_MODE
printf 'Selected AI_MODE=%s\n' "$AI_MODE"
exec uvicorn server:app --host 0.0.0.0 --port 8000
