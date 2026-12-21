# ASTRA verification and release acceptance

## Verification philosophy

A deployment is not proven by successful compilation. The complete path must be tested across identity, policy, data retrieval, MCP, models, actions and the user interface. Report what was actually run; do not mark unrun checks as passed.

## Test layers

### 1. Static and unit checks

- Typecheck, lint, formatting and build.
- Schema validation for every record and MCP tool contract.
- Provider adapter contract tests with mocked HTTP only at the provider boundary.
- Policy decision tests for roles, attributes, relationships, tenant, instance, purpose and consent.
- HMAC/signature canonicalisation, constant-time compare, timestamp window and replay tests.
- Idempotency receipt and uncertain outcome recovery tests.
- Redaction and audit-shaping tests to ensure secrets and unnecessary personal data are absent.

### 2. Component integration tests

- AppDeploy adapter against the AppDeploy test/synthetic dataset.
- Worker-to-AppDeploy service bridge with valid and invalid service signatures.
- MCP tool discovery, valid input, invalid input, unauthorized input, timeout and bounded output.
- Provider adapter success, rate limit, timeout, malformed response, empty response and fallback.
- Audit event creation and failure handling.

### 3. End-to-end staging tests

Use only synthetic identities and records:
- owner/admin can inspect the designated DIM demo sandbox;
- ordinary staff cannot retrieve DIM004/DIM005 in contexts where policy denies them;
- student A cannot retrieve student B's private timetable/profile;
- merchant A cannot retrieve merchant B's private information;
- a valid tool call returns evidence from the permitted instance;
- an unregistered tool, wrong tenant, forged user ID or replayed request is blocked;
- Data Inspector cannot perform writes;
- Agents cannot execute an unapproved action;
- a Chat request can retrieve approved context, call a model and return an evidence-grounded response;
- provider failure returns a safe error or an explicitly configured fallback, never fabricated data.

### 4. Deployment and operational tests

- Cloudflare staging Worker reports healthy.
- Protected MCP endpoint requires authentication.
- Tools list and execute correctly over Streamable HTTP.
- AppDeploy bridge is reachable only from the intended Worker/service identity.
- No secret appears in browser assets, Git history, Worker logs, AppDeploy logs or CI output.
- Rate limits, request limits, timeouts and circuit breakers behave as configured.
- Confirm rollback to the previous Worker deployment and previous AppDeploy source version.
- Backup/restore rehearsal is recorded before any destructive migration or production data activation.

## Release-blocking acceptance matrix

| Area | Pass condition |
|---|---|
| Data integrity | IDs, tenant/instance scope, DIM, source and timestamps are validated; existing records survive deployment |
| Bridge authentication | Invalid, expired, tampered and replayed service calls are rejected |
| Authorization | Cross-tenant, cross-instance and wrong-owner requests return no protected evidence |
| MCP contracts | Only registered tools appear; invalid schemas and unauthorized calls are rejected |
| Read/write separation | Data Inspector is read-only; Chat has no implicit write permission |
| Agent safety | Write tools require policy checks, approval where configured, idempotency and audit |
| Model independence | Provider change does not require changing ASTRA product interfaces |
| Failure handling | Database, bridge, MCP and provider outages fail safely; no fabricated success |
| Audit | Correlation ID and minimal decision metadata cover every protected operation |
| Operations | Staging smoke, logs/alerts and rollback rehearsal pass |
| Privacy readiness | No live personal data before privacy/security review and required controls are accepted |

## Suggested initial service objectives

Treat these as targets to measure and tune, not existing guarantees:
- health/readiness route p95 under 250 ms under the agreed test load;
- MCP read-only tool p95 under 1.5 s when the AppDeploy bridge responds within its own budget;
- no unbounded database scans or unbounded MCP outputs;
- zero successful unauthorized cases in the security suite;
- 100% of protected write attempts have actor, policy decision and idempotency/audit receipts;
- no secrets in source, client bundles, test snapshots or logs.

Measure cold start, regional variance, upstream latency, rate limits and concurrent users separately. Exclude LLM generation time from the non-LLM API objective and report it separately.

## Completion report template

- Scope and exact source revision:
- Components/files changed:
- Environment: local / staging / production:
- Build and static checks:
- Unit/integration/E2E checks:
- Negative security cases:
- Deployment ID and URL (verified only):
- Rollback tested:
- Known failures and risks:
- External access/approvals still required:
- Release decision: pass / conditional / blocked.

A "pass" requires all release-blocking rows relevant to the delivered scope. Unknown or untested is not pass.
