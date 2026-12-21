---
name: astra-platform-engineering
description: Use for ASTRA platform architecture, database, MCP, security, model gateway, Cloudflare and verification tasks.
---

# ASTRA Platform Engineering

Read the reference files in this directory before changing ASTRA. Preserve the existing AppDeploy frontend and AppDeploy app-scoped database. Cloudflare Workers must use an authenticated service bridge; they cannot directly import the AppDeploy database SDK. LLMs are replaceable language/reasoning providers, never policy authorities. MCP exposes allowlisted tools, never arbitrary database or shell access.
