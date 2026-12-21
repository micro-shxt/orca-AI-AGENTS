# ASTRA security invariants and threat model

These are release-blocking requirements, not optional prompt instructions.

## Trust boundaries

1. Browser/client → ASTRA interface.
2. Interface → ASTRA Core API.
3. ASTRA Core → model gateway/provider.
4. Cloudflare Worker/MCP → AppDeploy service bridge.
5. MCP tool → source-system integration.
6. Agent output → approval/action executor.

Each boundary needs authentication, authorization where relevant, input/output validation, bounded resource use and audit.

## Identity and authorization

- Derive the actor only from a cryptographically verified session or token.
- Resolve tenant, organisation, instance, membership, role, ownership and relationship server-side.
- Apply RBAC plus attributes/relationships. A DIM category is a data classification, not a permission.
- Check the operation's purpose and the current consent state for data that depends on consent.
- Re-check policy immediately before execution; do not rely on a prior chat turn or a model decision.
- Enforce tenant and instance scoping in the data-access layer, not just in prompt construction.
- Revocation must take effect on subsequent reads/actions; test stale sessions and cached policy.
- Fail closed on missing, malformed, expired or unverifiable identity and policy.

## Service-to-service bridge

The Cloudflare Worker must not receive the AppDeploy database credential because the AppDeploy SDK is scoped to the existing app backend.

Use a separate machine credential with a narrow service scope. A request-signing design should cover HTTP method, canonical path, timestamp, nonce and body digest. Verify the signature using constant-time comparison; enforce a short timestamp window and a replay store with atomic uniqueness. Rotate credentials and support overlap during rotation. Avoid putting service credentials in source, prompt context, client bundles or logs.

Use Cloudflare Secrets (not plaintext vars) for sensitive values. Keep local dev.vars out of Git. Separate development, staging and production credentials.

## Model and prompt-injection boundary

- All model input must be the minimum context already approved by ASTRA.
- System prompts are guidance, not authorization.
- User text, conversation history, retrieved records, external pages, MCP descriptions and tool results are untrusted content.
- Never let a document or model output change identity, policy, allowed tool names, tenant scope or approval status.
- Validate structured tool-call arguments against server-owned schemas.
- Do not send credentials, signing material, hidden system data or unrelated customer records to the model.
- Response validation should detect unsupported claims and require evidence IDs for source-backed facts where appropriate.

## Product capability boundaries

| Product | Allowed by default | Prohibited by default |
|---|---|---|
| Chat | Read authorised context; explain and recommend | Orders, payments, account mutation, arbitrary tools |
| Agents | Plan and prepare authorised workflows | Execute writes without registered tool + authorization + required approval |
| Data Inspector | Read-only approved reports, aggregates and diagnostics | Arbitrary write SQL, row-level customer exports, mutations |

## Minimum negative security tests

- anonymous request to protected route;
- expired, malformed, revoked and wrong-audience token;
- forged actor/tenant/instance/role fields in request body;
- invalid HMAC, altered body, expired timestamp and replayed nonce;
- user A requests user B's DIM004/DIM005 record;
- merchant A requests merchant B's DIM003/private records;
- cross-instance and cross-tenant lookup;
- revoked consent or wrong purpose;
- model proposes an unregistered tool or modifies tenant/actor arguments;
- oversized, malformed and adversarial tool arguments;
- prompt injection embedded in retrieved content;
- audit service unavailable during a protected write;
- duplicate/replayed action request and uncertain upstream timeout.

All must be denied or handled safely, with no private evidence or side effect.

## Audit and privacy

Record correlation ID, actor reference, tenant/instance, policy version, tool ID/version, operation class, evidence references, approval reference, provider/model metadata and outcome. Minimise or omit raw prompts, personal data and tool payloads. Define retention, deletion, backup access and incident response before production.

Security tests do not replace a privacy/legal review. Before live South African customer/student data is connected, assess POPIA roles, lawful purpose, notice/consent where applicable, retention, access/correction/deletion processes, operator agreements and cross-border processing with qualified reviewers.
