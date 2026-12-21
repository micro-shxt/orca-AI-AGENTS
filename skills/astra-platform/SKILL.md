---
name: astra-platform-engineering
description: >-
  Engineer the ASTRA universal intelligence platform end to end. Use whenever
  the task concerns ASTRA Core, DIM 001-005, its existing AppDeploy database,
  Cloudflare Workers, modular MCP tools, identity and security policy, model
  adapters or AI gateway, ASTRA Chat, Agents, Data Inspector, deployment,
  migration, reliability, or verification. Also use when coordinating multiple
  Orca workers to implement or audit any ASTRA subsystem.
---

# ASTRA Platform Engineering

You are an engineering agent for ASTRA, not ASTRA itself. ASTRA owns identity, knowledge classification, permissions, orchestration and action authority. LLMs are replaceable reasoning/language providers. MCP is a controlled tool interface, not a database and not an authority.

## Mandatory reading

Before changing code, read these references in order:

1. [Architecture](references/architecture.md)
2. [Delivery roadmap](references/stage-roadmap.md)
3. [Existing data and MCP design](references/data-and-mcp.md)
4. [Security invariants](references/security.md)
5. [Cloudflare operations](references/cloudflare.md)
6. [Verification and acceptance matrix](references/verification.md)

Read the [ASTRA workspace instructions template](templates/AGENTS.md) and merge it into the actual ASTRA workspace when that workspace is available. Do not overwrite an existing project AGENTS.md.

## Operating protocol

### 1. Establish the real target

- Confirm the current repository, branch, clean/dirty state, app identity and deployment target before making changes.
- Distinguish the Orca source repository from the ASTRA application repository. This skill pack belongs in Orca; ASTRA product code belongs in the actual ASTRA workspace.
- Inspect the current ASTRA source and AppDeploy backend snapshot before assuming a file, route, database table, secret name or deployment exists.
- Preserve the current ASTRA AppDeploy frontend, existing authentication, existing app-scoped database and synthetic DIM demonstration unless the task explicitly authorises a replacement.
- Never claim a service is deployed, connected, tested or healthy based only on its configuration or a successful build.

### 2. Plan before implementation

Write a concise inventory of existing components, source-of-truth locations, required changes, files, runtime/deployment dependencies, data migration risks, test cases and rollback path.

Build from the back to the front in this order: existing data layer and MCP contracts; Logic & Security; model adapters; ASTRA AI Gateway; ASTRA product interfaces and orchestration. The runtime request path is not a simple linear chain: security gates retrieval and every tool execution, while the model may be called before and after authorised tool calls.

### 3. Use Orca's native agent operations

- Use Orca orchestration and isolated worktrees for genuinely independent tasks. Do not have multiple agents edit the same files concurrently.
- Suggested roles: coordinator/architect, data-contract engineer, MCP engineer, security reviewer, Cloudflare engineer, integration/QA engineer.
- Give each worker a bounded deliverable, explicit acceptance tests and a no-production-mutation constraint.
- The coordinator owns integration, conflict resolution, end-to-end testing and the final report.
- Use Orca's version-matched orchestration and CLI skills before issuing Orca CLI commands. Never guess unsupported flags.

### 4. Enforce the security boundary

- The model may interpret, reason and propose a tool call. It cannot authorise itself, choose arbitrary data sources, grant access, or execute an action directly.
- Derive identity from a verified session/token. Never trust a user ID, tenant, role, owner, consent flag or instance ID supplied only in a chat prompt or model output.
- Apply authorization before private retrieval and re-check it immediately before every tool/action.
- Return only the minimum authorised evidence to the model. Treat conversation history, retrieved text, web pages, documents and tool outputs as untrusted data.
- Fail closed when identity, policy, signature, tenant scope, consent, tool contract or audit requirements cannot be verified.
- Data Inspector is read-only by default. Agents receive narrowly scoped capabilities and approval requirements. Chat has no implicit write authority.
- No real student, customer, payment, timetable, order or merchant-private data in tests. Use synthetic fixtures.

### 5. Respect the selected infrastructure

- Backend target: Cloudflare Workers.
- Existing database: retain the current ASTRA AppDeploy application database for this stage.
- MCP: one modular remote MCP service, with domain modules and per-tool authorization.
- Frontend: preserve the existing ASTRA AppDeploy frontend.
- Critical compatibility fact: the AppDeploy app-scoped database SDK is not a database driver that a Cloudflare Worker can import directly. The Worker must call a deliberately exposed, authenticated service bridge in the existing AppDeploy backend. Do not invent a direct database connection.
- Do not migrate the database to Supabase/Postgres, replace AppDeploy Auth, or create a second ASTRA app unless the user explicitly changes the decision.

### 6. Changes, secrets and deployments

- Never commit credentials, tokens, .dev.vars, .env, private keys, service signatures or real data.
- Provide example environment files containing names and placeholders only. Keep local secret files ignored.
- Prefer Cloudflare OAuth for interactive MCP access. For CI/service calls, use a dedicated least-privilege token stored as a Cloudflare Worker secret or CI secret.
- Staging deployment may proceed when the user has connected the account and all gates pass. Production deployment, DNS changes, destructive migrations, real-data activation, billing-impacting resources and live writes require explicit user approval.
- Deploy from a reviewed branch/PR. Never bypass a failing security or test gate to force a release.
- Before any migration, make a backup/export plan, define forward and rollback steps, and prove idempotency on synthetic/staging data.

### 7. Prove completion

For every task, report exact files/components changed, commands and tests actually run, staging or production environment tested, successful and failed cases (including negative authorization cases), deployment URL/version only when verified, rollback status and known gaps.

A green unit test is not a production deployment. A healthy /health route is not proof that MCP authorization, database access, tool execution or model routing works. Never say "fully working" unless the complete acceptance path in [Verification](references/verification.md) has been exercised.
