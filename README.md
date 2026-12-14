# LaunchDarkly MCP

Connect ADI agents and assistants to [LaunchDarkly](https://launchdarkly.com/docs/home/getting-started/mcp) through LaunchDarkly's official remote Model Context Protocol (MCP) server. Inspect feature flags, environments, targeting rules, segments, and progressive rollouts.

| kind | name | what it is |
| --- | --- | --- |
| mcp | `launchdarkly` | LaunchDarkly's official Streamable HTTP MCP server (`https://mcp.launchdarkly.com/mcp`) |

## What it does

- **Feature flags** — Search, inspect, and audit feature flags and their variations across environments.
- **Targeting & rollouts** — Review targeting rules, segments, and percentage rollouts.
- **Flag hygiene** — Identify stale or fully rolled-out flags ready for code cleanup.

## Install it

```sh
adi-mono marketplace install adi/launchdarkly
```

This registers the `launchdarkly` MCP server definition (`https://mcp.launchdarkly.com/mcp`, Streamable HTTP transport) in your ADI MCP store.

Attach it to any ADI agent in **Settings → Agents** or via CLI:

```sh
adi-mono agents save <your-agent> --mcp launchdarkly
```

Verify the server definition:

```sh
adi-mono mcp show launchdarkly
```

## Authentication

- **Transport**: Streamable HTTP (`https://mcp.launchdarkly.com/mcp`)
- **Auth**: OAuth 2.1 — sign in with your LaunchDarkly account when prompted.

## Verify

Once connected and authenticated, try asking your agent:

> "List active feature flags in my production LaunchDarkly environment."

## Links

- Official MCP documentation: https://launchdarkly.com/docs/home/getting-started/mcp
