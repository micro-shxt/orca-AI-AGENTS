# Cloudflare Worker, MCP and deployment operations

## Selected deployment model

- ASTRA backend and remote MCP entrypoint: Cloudflare Workers.
- Existing ASTRA frontend and AppDeploy SDK database adapter: preserve inside the current AppDeploy app.
- Cloudflare Worker connects to the existing AppDeploy backend through a narrow authenticated service bridge.
- One modular MCP Worker initially; modules are separate code units and tool registries, not separate deployments by default.

## Suggested Worker layout

Keep the implementation small and modular. Example logical layout:

~~~text
astra-worker/
  wrangler.jsonc
  package.json
  src/
    index.ts
    app.ts
    auth/
      mcp-auth.ts
      service-signature.ts
    core/
      contracts.ts
      policy-client.ts
      audit.ts
    bridge/
      appdeploy-client.ts
    mcp/
      server.ts
      registry.ts
      modules/
        knowledge.ts
        projects.ts
        business.ts
        academic.ts
        analytics.ts
        actions.ts
    routes/
      health.ts
      diagnostics.ts
  test/
    auth.test.ts
    bridge.test.ts
    mcp-tools.test.ts
    policy-boundary.test.ts
~~~

This is a target layout, not a claim that these files already exist.

## Runtime choice

For a stateless remote MCP endpoint, use the supported Cloudflare Workers MCP integration (Cloudflare Agents SDK createMcpHandler or the current official MCP SDK integration selected after checking versions). Use Durable Objects only when a requirement needs durable coordination, atomic replay protection, stateful sessions or concurrency control. Do not add Durable Objects, KV, D1 or R2 just because they exist.

A REST layer may use Hono if it helps keep /health, internal service routes and /mcp organised. Keep the MCP server and business policy modules independent of the HTTP framework.

## Environment separation

Maintain independent development, staging and production environments. Use explicit environment bindings and distinct service credentials. Do not copy production secrets to preview environments.

Use wrangler.jsonc for non-secret configuration and bindings. Store API tokens, HMAC keys and service credentials with Cloudflare Secrets / Secrets Store; do not put secrets in vars, JSON config, GitHub files or the browser bundle. Local .dev.vars must be ignored by Git.

## Orca connection to Cloudflare

Cloudflare provides a managed API MCP endpoint at:

https://mcp.cloudflare.com/mcp

Configure it on the host that will run the ASTRA engineering workspace:

1. In Orca, open Settings → MCP servers.
2. Choose Custom server and paste https://mcp.cloudflare.com/mcp.
3. Complete Cloudflare OAuth in the browser and select only the account/product permissions needed for ASTRA Worker development and deployment.
4. Open Settings → Repository → MCP servers for the ASTRA engineering workspace and enable the Cloudflare server for that repository. Host-level servers are not automatically enabled for every repository.
5. Start a new agent session (or let the current chat pick up the connection on its next turn) and verify the server reports signed in and its identity/account is the intended one.

Orca's current documented setup is at https://orca.dev/docs/agents/mcp-servers. Cloudflare's managed API MCP documentation is at https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/.

For unattended CI, use a dedicated narrowly scoped API token held in CI secrets, not a personal all-access token. Never put the token in a repository file or prompt.

The Cloudflare MCP connection gives an agent the ability to operate Cloudflare APIs. It does not provide access to ASTRA's AppDeploy database or grant ASTRA end users permissions. Those remain separate integration and authorization boundaries.

## Development and deployment sequence

1. Inspect the current Cloudflare account, existing Worker names and environments. Never assume a Worker/account is empty.
2. Confirm the target ASTRA Worker name and account from the connected account.
3. Run local typecheck/lint/unit tests.
4. Run wrangler dev with synthetic fixtures and development-only secrets.
5. Test MCP discovery and tool calls with MCP Inspector or an equivalent protocol client.
6. Deploy to staging only after the user has connected an appropriately scoped account.
7. Exercise positive and negative authorization cases against staging.
8. Review Worker logs, error rates, latency, rate limits and AppDeploy bridge health.
9. Production deployment requires explicit approval, a known rollback version and an operational owner.

Typical commands (adapt to the actual package manager and current Wrangler version):

~~~sh
npx wrangler login
npx wrangler dev
npx wrangler deploy --env staging
npx wrangler secret put ASTRA_APPDEPLOY_BRIDGE_KEY --env staging
npx wrangler deployments list
~~~

Never run a production deploy just to see whether configuration works.

## Operational controls

- Define CPU/time budgets, request body limits, response size limits and upstream timeouts.
- Use bounded retries and circuit breakers for the AppDeploy bridge and model providers.
- Add rate limits by verified principal/tenant and a separate abuse limit for anonymous public routes.
- Configure health endpoints that reveal component status without disclosing credentials or internal topology.
- Ensure the MCP endpoint rejects unauthenticated clients and authorises each tool independently.
- Add alarms for bridge failures, auth denials spikes, provider failures, latency and unusual tool volume.
