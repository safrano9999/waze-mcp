# Waze MCP over HTTP

[Our Waze fork](https://github.com/safrano9999/waze-mcp-upstream), based on
[Huftierchen/waze-mcp](https://github.com/Huftierchen/waze-mcp), wrapped with
Supergateway 4.1.0 for MCP Streamable HTTP. The runtime base is the original
`supercorp/supergateway` image, with Node.js 26.12.1 and Python 3.15.1.
The fork handles Waze HTTP 403 responses through fresh `curl_cffi` Chrome
sessions and uses the current address-search endpoint. The image recipe
contains no inline Waze source patches.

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

The fork revision is pinned to
`f578278c16892f39b7c46e2042c75f4fcdda7bc0` and its archive is checksum verified.
Dependency locks, fallback code and regression checks live in the fork.
The image build runs its regression checks; smoke tests verify MCP initialization
and all three tool schemas without making live Waze requests.
