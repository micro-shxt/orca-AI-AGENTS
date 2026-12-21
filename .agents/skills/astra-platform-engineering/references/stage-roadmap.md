# ASTRA delivery roadmap

The user-selected build order is back-to-front. Do not skip a stage because an LLM can simulate its output.

## Stage 0 — source inventory and preservation

- Identify the active ASTRA AppDeploy app, last valid source snapshot, backend routes, frontend routes, SDK version and current secrets by name only.
- Confirm that the existing AppDeploy database holds current ASTRA records and identify existing logical tables.
- Snapshot/backup source and data before structural changes.
- Record known non-production boundaries: DIM demo records are synthetic; SMART data is synthetic; live project connectors are not connected.
- Establish branch, staging environment, build command, test commands and rollback version.

**Exit gate:** inventory is evidence-based; no existing UI, authentication, synthetic records or production state has been removed.

## Stage 1 — data foundation and modular MCP

- Define stable record and tool contracts for instances, DIM records, provenance, identity references, memberships, grants, consents, connector registry, tool registry, approvals and audit.
- Preserve the AppDeploy database SDK as the active adapter. Do not treat it as PostgreSQL, assume SQL/RLS features, or access its data directly from Cloudflare.
- Add an explicit, minimal, authenticated service bridge from the Cloudflare Worker to the existing AppDeploy backend. The bridge exposes allowlisted operations, not arbitrary database query execution.
- Create one modular MCP Worker/service. Keep modules separate in code: knowledge, projects, business, academic, analytics and (later) approved actions.
- Stage 1 tools should be read-only and synthetic-data-only until Stage 2 identity/ownership controls pass.

**Exit gate:** local MCP server starts; tool discovery works; every tool has a schema, scope and risk declaration; the AppDeploy bridge rejects unauthenticated/tampered/replayed calls; synthetic reads succeed; no write-capable tool is exposed.

## Stage 2 — universal identity and Logic & Security

- Bind verified identities to tenants, organisations, memberships, roles, instance access and ownership/relationship records.
- Implement RBAC plus attributes/relationships and a central policy decision interface.
- Enforce scope in the AppDeploy service bridge before data retrieval and again before any mutation.
- Implement consent/purpose checks, revocation, policy versioning and audit receipts.
- Add cross-tenant, cross-instance, ownership, revoked-consent, expired-token, tampered-signature and replay tests.

**Exit gate:** all negative authorization tests pass; missing or unavailable identity/policy fails closed; no prompt or model output can grant authority.

## Stage 3 — model adapters

- Implement a common provider-neutral request/response contract.
- Add provider adapters independently, initially only those for which credentials and API terms are available.
- Normalize text, tool calls, usage, finish reasons, context limits, streaming, errors and timeouts.
- Add capability declarations and model health/circuit-breaker tests.

**Exit gate:** each configured adapter passes contract tests; one unavailable provider cannot corrupt another; no provider secret reaches the browser or logs.

## Stage 4 — ASTRA AI Gateway

- Select providers by task capability, policy, latency, cost and availability.
- Add explicit fallback rules, retries with bounded budgets, circuit breakers, provider health, per-tenant rate limits and spend limits.
- Keep model routing inside ASTRA; products call ASTRA's stable gateway interface, not provider URLs directly.
- Record provider/model/latency/usage metadata without logging secrets or unnecessary personal content.

**Exit gate:** provider switching does not require product code changes; invalid tool requests remain blocked regardless of model choice; budgets and fallback behavior are tested.

## Stage 5 — Core orchestration and persistent memory

- Integrate identity, policy, DIM retrieval, gateway, tool registry, MCP execution, audit and response validation.
- Add server-side per-user/per-instance conversations and controlled memory references.
- Treat history and retrieved documents as untrusted data, not identity or authorization evidence.
- Add context minimisation, provenance and freshness checks.

**Exit gate:** full request/response/tool path works in staging with synthetic records and correlation IDs.

## Stage 6 — ASTRA products

- ASTRA Chat: multi-turn chat, embedded and standalone surfaces; access identical Core APIs.
- ASTRA Agents: time/chat/domain-event triggers; registered tool contracts; approvals, idempotency, bounded retries and execution audit.
- ASTRA Data Inspector: approved analytical views, query templates, row/column caps, aggregation and PII minimisation; read-only by default.

**Exit gate:** each product uses the same Core and cannot exceed its own permission envelope.

## Stage 7 — hardening and rollout

- Run the complete verification matrix, load/abuse tests, backup/restore rehearsal and rollback rehearsal.
- Review POPIA implications, retention, consent, access logging, data residency, incident response and legal obligations with qualified reviewers before real data is activated.
- Roll out to a synthetic staging instance first, then a limited pilot, then broader production only after explicit approval.

**Exit gate:** all release-blocking checks pass, unresolved risks are documented and accepted by the owner, monitoring and rollback are ready.
