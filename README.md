# Waze MCP over HTTP

[Huftierchen/waze-mcp](https://github.com/Huftierchen/waze-mcp) wrapped with
Supergateway 4.1.0 for MCP Streamable HTTP. The Waze server runs unchanged over
stdio behind the gateway. Node.js 26.12.1 supplies the runtime.

## Connection

Inside the same Podman network, use `http://waze-mcp:8000/mcp`.
The health endpoint is `http://waze-mcp:8000/healthz`.
The example Quadlet uses the `core` network without publishing a host port,
so LiteLLM can reach it directly.
Port 8000 and the `/mcp` path are fixed inside the container.

Each MCP session has its own upstream process. Idle sessions expire after
30 minutes. The gateway has no built-in client authentication; publish through
your existing authenticated reverse proxy when external access is needed.

## Tools

| Tool | Purpose |
|---|---|
| `get_travel_time` | Travel time, distance and route name |
| `get_routes` | Up to three alternative routes |
| `geocode_address` | Resolve an address to coordinates |

Region (`eu` by default), vehicle type, toll avoidance, ferry avoidance and
realtime traffic are tool arguments, rather than environment variables.

## Environment

Copy `env.example` to `.env` if desired. All settings are optional.
When installing the example Quadlet, place that file at
`~/.config/waze-mcp/.env`, as referenced by its `EnvironmentFile` setting.

| Variable | Default | Values |
|---|---|---|
| `LOG_LEVEL` | `info` | `debug`, `info`, `none` |

Upstream defines no environment variables and does not use an API key or Waze
account. It calls Waze's livemap routing and address-search endpoints directly.
No persistent volume is required.

## Images and releases

Private image: `ghcr.io/safrano9999/safrano9999-mcp-waze:latest`, with additional `YYYY.M.N` tags.
Builds and HTTP MCP smoke tests run only on GitHub-hosted Actions runners.
Local image pulls use Smart1; the example Quadlet specifies `Pull=never`.

Workflow and Containerfile sources live in
`safrano9999/SCRIPTS/githubactions/waze-mcp/`; `.github/` copies are generated
using `python3 githubactions/sync.py waze-mcp` from SCRIPTS.

The upstream revision is pinned to
`fa0dbc8154ce0a4b7d444e6d73c18c69d3c37aa7` and its archive is checksum verified.
The original package manifest and a dependency lockfile are kept in `upstream/`.
Smoke tests verify MCP initialization and all three tool schemas without making
live Waze requests.
