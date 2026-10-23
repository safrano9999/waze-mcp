#!/bin/sh
set -eu

case "${LOG_LEVEL:-info}" in
    debug|info|none) ;;
    *) echo 'LOG_LEVEL must be debug, info, or none' >&2; exit 64 ;;
esac

exec supergateway \
    --stdio 'node /opt/waze-mcp/dist/index.js' \
    --outputTransport streamableHttp \
    --stateful \
    --sessionTimeout 1800000 \
    --port 8000 \
    --streamableHttpPath /mcp \
    --healthEndpoint /healthz \
    --logLevel "${LOG_LEVEL:-info}"
