import { agents, events, secrets, trigger } from "@adi/sdk";

if (!trigger.hasPayload()) {
  console.log("[launchdarkly-webhook] empty payload (manual test fire) — nothing to process");
  process.exit(0);
}

const rawBytes = await trigger.rawPayload();
const headers = await trigger.headers();

const secretVar = trigger.extra("webhook_secret_env", "LAUNCHDARKLY_WEBHOOK_SECRET")!;
const webhookSecret = await secrets.get(secretVar);
const signature = headers["x-ld-signature"];

if (webhookSecret) {
  if (!signature?.trim()) {
    console.error("[launchdarkly-webhook] missing X-LD-Signature header");
    process.exit(1);
  }
  if (!trigger.verifyHmac({ secret: webhookSecret, signature, payload: rawBytes })) {
    console.error("[launchdarkly-webhook] invalid X-LD-Signature");
    process.exit(1);
  }
} else {
  console.warn(
    `[launchdarkly-webhook] ${secretVar} is not set — skipping X-LD-Signature verification`,
  );
}

let payload: Record<string, any>;
try {
  payload = JSON.parse(new TextDecoder().decode(rawBytes));
} catch (err) {
  console.error(`[launchdarkly-webhook] payload is not valid JSON: ${err}`);
  process.exit(1);
}

function clean(v: string): string {
  return v
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

const rawKind = typeof payload.kind === "string" ? payload.kind : "event";
const kind = clean(rawKind) || "event";
const rawAction =
  typeof payload.accesses?.[0]?.action === "string"
    ? payload.accesses[0].action
    : typeof payload.titleVerb === "string"
      ? payload.titleVerb.split(/\s+/)[0]
      : "updated";
const action = clean(rawAction) || "updated";
const eventKey = `${kind}.${action}`;

const name: string = payload.name ?? payload.target?.name ?? "";
const title: string = payload.title ?? payload.shortDescription ?? name ?? eventKey;
const member: string =
  payload.member?.email ??
  [payload.member?.firstName, payload.member?.lastName].filter(Boolean).join(" ");
const resource: string = payload.accesses?.[0]?.resource ?? "";
const description: string = payload.description ?? "";

console.log(
  `[launchdarkly-webhook] ${eventKey}${name ? ` (${name})` : ""}: ${title}`,
);

const summary = {
  id: payload._id ? String(payload._id) : "",
  kind,
  action,
  ...(name ? { name } : {}),
  title,
  ...(description ? { description } : {}),
  ...(member ? { member } : {}),
  ...(resource ? { resource } : {}),
  ...(payload.date ? { date: payload.date } : {}),
};

if (trigger.extraBool("emit_events", true)) {
  const eventName = `launchdarkly.${eventKey}`;
  try {
    await events.emit(eventName, summary);
  } catch (err) {
    console.error(`[launchdarkly-webhook] failed to emit ${eventName}: ${err}`);
  }
}

const agent = trigger.extra("agent");
const eventsRaw = trigger.extra("events", "flag.updated,flag.created,flag.deleted")!;
const allowedEvents =
  eventsRaw === "*"
    ? null
    : new Set(
        eventsRaw
          .split(",")
          .map((s) => clean(s.trim()))
          .filter(Boolean),
      );

if (agent && (!allowedEvents || allowedEvents.has(eventKey) || allowedEvents.has(kind))) {
  const lines = [
    `LaunchDarkly ${eventKey}${name ? ` (${name})` : ""}: ${title}`,
    member ? `Actor: ${member}` : "",
    resource ? `Resource: ${resource}` : "",
    description ? `Description: ${description}` : "",
    "",
    "Use the launchdarkly MCP server to inspect the feature flag targeting rules, environments, and rollout state, then summarize the impact and any risks.",
  ].filter((line, idx, arr) => line !== "" || (idx > 0 && idx < arr.length - 1));

  try {
    await agents.run(agent, { message: lines.join("\n") });
  } catch (err) {
    console.error(`[launchdarkly-webhook] failed to launch agent ${agent}: ${err}`);
    process.exit(1);
  }
}
