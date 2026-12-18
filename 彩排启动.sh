#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
if curl -fsS http://127.0.0.1:8790/api/health 2>/dev/null | grep -q '"version": "v16.1"'; then echo 'V16.1 已启动：http://127.0.0.1:8790/'; exit 0; fi
if [[ -z ${MINIMAX_API_KEY:-} || -z ${DEEPSEEK_API_KEY:-} ]]; then echo '当前环境未配置两项模型服务，请在已配置的本机环境中启动。'; exit 1; fi
exec python3 bridge_server.py 8790
