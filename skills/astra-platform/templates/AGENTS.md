# ASTRA workspace instructions

These instructions belong in the actual ASTRA application workspace. Merge them into an existing AGENTS.md rather than replacing existing project instructions.

## Architectural authority

- ASTRA Core owns identity, policy, data access, instance boundaries, tool registry, action approval and audit.
- LLMs are replaceable language/reasoning providers. They never own policy or authority.
- Chat, Agents and Data Inspector share one Core but have different permissions.
- DIM001–DIM005 are classifications, not permissions.
- Keep the existing AppDeploy frontend, authentication and app-scoped database unless the product owner explicitly approves a migration.

## Existing database constraint

The current ASTRA backend uses the AppDeploy SDK and the AppDeploy app-scoped database. That SDK is available to the existing AppDeploy backend; do not assume a Cloudflare Worker can import it or access the database directly.

Use a narrow authenticated service bridge between Cloudflare and AppDeploy. Do not expose arbitrary SQL/table operations. Do not migrate to Supabase/Postgres without an explicit decision.

## Security

- Derive actors from verified sessions/tokens, never from prompt text or caller-supplied user IDs.
- Enforce tenant, instance, ownership, relationship, role, purpose and consent before private retrieval and again before every action.
- Fail closed when identity, policy, signature or audit requirements fail.
- LLM output and MCP arguments are untrusted. Validate against server-owned schemas.
- Data Inspector is read-only by default. Agent writes require registered tools, policy checks, idempotency and approvals.
- Never commit secrets, private data, production exports or local secret files.

## Change and test policy

- Inspect the current source and test commands before editing.
- Use a feature branch and preserve a rollback point.
- Prefer small, reviewable modules and stable interfaces.
- Use synthetic data for tests and staging.
- Test both allowed and denied cases. Include cross-tenant and cross-instance isolation, replay/tamper, revoked consent, prompt-injection and invalid tool-call cases.
- Do not claim deployment, live connectivity or end-to-end success without direct verification.
- Production deployments, destructive migrations, DNS changes, enabling live data and real writes require explicit owner approval.

## Required work report

Report the exact files changed, checks run and results, environment tested, actual deployment evidence, rollback status, known gaps and outstanding approvals. Untested is not passed.
