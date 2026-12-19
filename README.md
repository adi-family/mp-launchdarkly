# LaunchDarkly

Connect ADI agents and assistants to [LaunchDarkly](https://launchdarkly.com/docs/home/getting-started/mcp) through LaunchDarkly's official remote Model Context Protocol (MCP) server, and react automatically to LaunchDarkly feature flag and audit webhooks. Inspect feature flags, environments, targeting rules, segments, and progressive rollouts.

| kind | name | what it is |
| --- | --- | --- |
| mcp | `launchdarkly` | LaunchDarkly's official Streamable HTTP MCP server (`https://mcp.launchdarkly.com/mcp`) |
| trigger | `launchdarkly-webhook` | Webhook trigger (`POST /api/hooks/launchdarkly-webhook`) that verifies `X-LD-Signature` (HMAC-SHA256), emits `launchdarkly.<kind>.<action>` ADI events, and optionally launches an agent |

## What it does

- **Feature flags** — Search, inspect, and audit feature flags and their variations across environments.
- **Targeting & rollouts** — Review targeting rules, segments, and percentage rollouts.
- **Flag hygiene** — Identify stale or fully rolled-out flags ready for code cleanup.
- **Webhook automation** — Receive LaunchDarkly audit webhooks (`flag`, `segment`, `project`, `environment`), verify `X-LD-Signature` (HMAC-SHA256), emit `launchdarkly.<kind>.<action>` platform events, and optionally launch an agent.

## Install it

```sh
adi-mono marketplace install adi/launchdarkly
```

This registers:

1. The `launchdarkly` MCP server definition (`https://mcp.launchdarkly.com/mcp`, Streamable HTTP transport) in your ADI MCP store.
2. The `launchdarkly-webhook` webhook trigger (installed **disabled** by default).

Attach the MCP server to any ADI agent in **Settings → Agents** or via CLI:

```sh
adi-mono agents save <your-agent> --mcp launchdarkly
```

Verify both elements:

```sh
adi-mono mcp show launchdarkly
adi-mono triggers show launchdarkly-webhook
```

## Configure the webhook trigger

1. **Register on ADI Relay and enable the trigger**:

```sh
adi-mono triggers save launchdarkly-webhook --enabled true \
  --extra relay=public-eu \
  --extra agent=<your-agent>
```

2. **Create a webhook in LaunchDarkly** — In LaunchDarkly (**Integrations → Webhooks → Add integration**), paste your relay URL, check **Sign this webhook** with a secret, and configure your resource policy filter.

3. **Store the signing secret in ADI** so `launchdarkly-webhook` verifies `X-LD-Signature`:

```sh
adi-mono secrets set LAUNCHDARKLY_WEBHOOK_SECRET "<your-launchdarkly-webhook-secret>"
```

### Trigger settings (`[extra]`)

| key | default | description |
| --- | --- | --- |
| `webhook_secret_env` | `LAUNCHDARKLY_WEBHOOK_SECRET` | Name of the ADI secret holding your LaunchDarkly webhook signing secret. |
| `agent` | `""` | Optional ADI agent id to launch when a matching webhook arrives. |
| `events` | `flag.updated,flag.created,flag.deleted` | Comma-separated `<kind>.<action>` or `<kind>` names that launch `agent` (`*` matches all). |
| `emit_events` | `true` | Emit `launchdarkly.<kind>.<action>` events onto the ADI event bus. |

## Authentication (MCP)

- **Transport**: Streamable HTTP (`https://mcp.launchdarkly.com/mcp`)
- **Auth**: OAuth 2.1 — sign in with your LaunchDarkly account when prompted.

## Verify

Once connected and authenticated, try asking your agent:

> "List active feature flags in my production LaunchDarkly environment."

## Links

- Official MCP documentation: https://launchdarkly.com/docs/home/getting-started/mcp
- LaunchDarkly Webhooks documentation: https://launchdarkly.com/docs/integrations/more/webhooks
