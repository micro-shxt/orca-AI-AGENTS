# ASTRA architecture contract

## Product identity

ASTRA is the platform and authority. ASTRA Chat, ASTRA Agents and ASTRA Data Inspector are product/capability surfaces that share the same Core. The model provider is replaceable infrastructure; it is not ASTRA's identity.

| Product | Primary purpose | Default authority |
|---|---|---|
| ASTRA Chat | Conversational interface, embedded widget and standalone portal | Read authorised context; no implicit writes |
| ASTRA Agents | Time-, conversation- and domain-event-triggered workflows | Narrowly scoped actions; approval and audit |
| ASTRA Data Inspector | Inspection, analytics, diagnostics and reporting | Read-only, aggregate/pseudonymise by default |

These are not three separate brains. They share identity, instance boundaries, DIM classification, policy enforcement, model routing, audit and registered tool contracts.

## Five logical layers

1. ASTRA AI / experience layer — user-facing Chat, Agents and Data Inspector interfaces.
2. ASTRA AI Gateway — internal model routing, provider adapters, capability matching, budgets, rate limits, timeouts and fallback.
3. Model providers — Gemini, Cloudflare Workers AI, Cerebras, Groq, xAI/Grok and future providers. Provider availability and model capability must be detected rather than assumed.
4. ASTRA Logic & Security — verified identity, instance resolution, RBAC/ABAC/relationship checks, DIM policy, consent/purpose, intent and tool validation, approval policy, audit and response controls.
5. Data & connectivity — existing AppDeploy database adapter plus modular MCP tools and other controlled connectors.

Layer 5 contains two distinct concerns:
- the database is the current persisted source of truth for ASTRA-owned records;
- MCP servers expose selected tools/resources. MCP is not a database, policy engine or identity provider.

## Runtime request path

The build order and runtime order are different. Implement the infrastructure back-to-front, but process each request through gated orchestration:

1. Interface submits request, session token, instance hint and conversation reference.
2. ASTRA verifies the session; derives actor, tenant, membership and permitted instance from trusted claims and server-side records.
3. Logic & Security classifies the operation and establishes the permitted data/tool scope.
4. ASTRA fetches only authorised evidence through the database adapter or a registered read-only connector.
5. The model gateway routes the redacted request and minimum approved context to a model when language understanding/reasoning is needed. Deterministic code handles permissions, arithmetic, state transitions and policy checks where possible.
6. The model may return text or a proposed registered tool call. The model output is untrusted input.
7. Logic & Security independently validates tool name, schema, actor, tenant, DIM scope, purpose, risk, consent, approval and idempotency.
8. The authorised tool executes through the MCP module or trusted service adapter. The tool obtains only scoped service capabilities.
9. Results are validated, minimised and returned to the model for natural-language explanation when useful.
10. ASTRA applies output safety/evidence checks, records an audit outcome and returns the response to the interface.

The security layer is a gate around retrieval and execution, not merely a filter after the model has already seen private data.

## Data and control-plane boundaries

ASTRA centrally governs:
- product and instance registry;
- tenant/organisation and membership relationships;
- DIM catalogue and policy metadata;
- provider/model registry and routing policy;
- connector/tool registry and capabilities;
- memory metadata, conversation references and audit metadata.

Project applications remain systems of record for their operational facts unless an explicit, reviewed integration changes that boundary. Do not silently duplicate a project's customer, order, booking, timetable or payment data into a global ASTRA store.

## DIM classifications

Preserve these identifiers and meanings:
- DIM001 — Global Knowledge.
- DIM002 — Project/Product Knowledge.
- DIM003 — Business Knowledge.
- DIM004 — Customer Knowledge.
- DIM005 — Private Operational Knowledge.

Classification says what information is. It does not grant access. Permission is evaluated from verified actor, tenant, instance, role, ownership, relationship, purpose, consent and requested operation.

Public interfaces may receive DIM001 and explicitly public portions of DIM002/DIM003. Private customer and operational records remain relationship-scoped. Never let one business access another business's private records. Data Inspector uses approved analytical views and minimises identifying data.

## Non-negotiable design properties

- Model independence: no product depends on a provider-specific response shape outside its adapter.
- Least privilege: no broad database credentials inside an LLM prompt or general MCP tool.
- Tenant and instance isolation: enforced in server code and the data adapter.
- Evidence provenance: responses can trace relevant facts to record IDs, source and freshness.
- Safe retries: writes use stable request IDs, idempotency and reconciliation.
- Reversibility: migrations and deployments have rollback plans.
- Observability: correlation IDs across interface, Core, gateway, MCP and data adapter, without logging secrets or full sensitive prompts.
