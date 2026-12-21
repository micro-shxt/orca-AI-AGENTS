# Existing data layer and modular MCP design

## Current implementation facts

The inspected ASTRA source snapshot uses the AppDeploy SDK in its backend and stores records in the AppDeploy application database. The current code includes logical tables/collections such as:
- astra_instances — instance registry.
- astra_dim_records — DIM 001–005 records, including synthetic demonstration records.
- astra_audit_logs — ASTRA request/audit metadata.
- smart_records — SMART synthetic demonstration records.

The current backend includes routes for Core status, instances, DIM records, policies, connectors, audit, session and chat. The existing DIM sandbox is synthetic. The existing model call is provider-specific in the current snapshot; provider abstraction is a future stage.

This is an app-scoped application database SDK, not a PostgreSQL connection string. Do not invent direct SQL access, RLS policies, database migrations or a Cloudflare database binding for it.

## Required adapter boundary

Create an explicit server-side adapter contract, for example:

- AstraDataPort: the Core-facing interface.
- AppDeployDataAdapter: implementation using the AppDeploy SDK, running only inside the existing ASTRA AppDeploy backend.
- CloudflareServiceBridgeClient: Worker-side HTTP client to the allowlisted AppDeploy backend service routes.

The Cloudflare Worker must not import the AppDeploy SDK or attempt to connect to the AppDeploy database directly.

The AppDeploy backend bridge must:
- expose named operations only (for example list permitted DIM evidence, fetch approved project summary, append an audit event);
- authenticate Cloudflare service requests with a dedicated machine identity;
- validate a request timestamp, nonce, method, path and body digest under a signed request scheme;
- reject expired timestamps, reused nonces, invalid signatures and unknown operations;
- derive end-user identity from a verified ASTRA-issued/verified token or signed, short-lived principal assertion, never from arbitrary headers or prompt fields;
- call existing Core policy code before retrieving any private record;
- return bounded, typed JSON without arbitrary table names, arbitrary SQL, unbounded scans or raw credential material.

If a signed service bridge cannot be implemented and tested, keep the Worker in local/mock mode and mark the AppDeploy data integration as blocked. Do not fake a live connection.

## Logical data contracts

Define schemas/contracts before adding new records. Minimum fields should include:
- stable record ID;
- tenant and instance scope;
- DIM code and classification;
- owner/subject/business relationship reference where applicable;
- permitted purpose and consent reference/state where applicable;
- source system, source record reference, observed/updated timestamps and provenance;
- synthetic/production marker;
- retention and deletion metadata where required.

Do not copy full operational datasets into ASTRA solely because MCP can read them. Prefer scoped lookups and aggregate views against the source-of-truth application.

## Modular MCP service

Use one remote MCP service with separate domain modules, shared request authentication, shared audit and a single tool registry. Keep module boundaries explicit:

| Module | Example tools | Initial access |
|---|---|---|
| knowledge | search_authorised_knowledge, read_evidence_record | Read-only; policy-filtered |
| projects | get_project_summary, list_project_tasks | Read-only; tenant/instance scoped |
| business | get_business_profile, get_business_rules | Read-only; own-business scope |
| academic | get_own_timetable, get_academic_summary | Read-only; authenticated owner scope |
| analytics | run_approved_report, get_metric_summary | Read-only; approved aggregate/query templates |
| actions | future create_order_draft, update_task_status | Disabled until Stage 2+, approval and idempotency gates pass |

Every tool contract must declare:
- immutable tool ID and version;
- validated input schema and bounded output schema;
- required authentication and permission scope;
- allowed tenant/instance/DIM categories;
- read or write classification and risk level;
- required purpose/consent;
- approval requirement;
- idempotency requirements for writes;
- audit event type;
- timeout and result-size limits.

## MCP execution rules

- Tool names and input schemas are allowlisted. Never expose arbitrary SQL, shell, filesystem or HTTP fetch tools to a model by default.
- MCP authenticates the calling client; ASTRA Logic & Security authorises the business operation. These are separate checks.
- A model tool call is a proposal. ASTRA validates it again immediately before execution.
- Tool output is untrusted evidence. Validate schema, source, scope and size before placing it back in model context.
- Strip secrets and unnecessary personal data. Do not return another tenant's records with a "please ignore" instruction; exclude them before the model sees them.
- Use bounded pagination and query limits. No list-all or unbounded scan tools.
- For writes, require a stable request/idempotency key, record the receipt with the effect, and reconcile uncertain outcomes instead of blindly retrying.

## Storage constraints and future migration

Respect the current AppDeploy database SDK's table and operation quotas, record-size limits, bounded reads and transaction constraints documented by the installed SDK. Keep large binary objects in a suitable object store rather than embedding them in records.

A future migration to managed PostgreSQL is a separate architecture decision. Do not silently implement it as part of the Cloudflare Worker or MCP work.
