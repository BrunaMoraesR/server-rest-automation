# AGENTS.md

All AI agents working in this repository must read `docs/ia/DOCTRINE.md` completely at the beginning of every new session or task and before any repository modification, test creation, refactor, configuration change, generated data, or Git operation.

Follow the doctrine as the repository's universal source of truth. If a task instruction conflicts with the doctrine, stop and explain the conflict rather than violating repository integrity.

Protected tests published on GitHub must not be modified, renamed, moved, overwritten, or deleted without explicit authorization. Before changing an existing test, request authorization in chat, obtain the change reason, and create a GitHub issue containing the test, reason, date, and author.

Use fully typed TypeScript and POM for all new browser scenarios. Do not use `unknown` or `any` as TypeScript types. Map API responses from Swagger/OpenAPI by operation and status, validate bodies at runtime, and throw explicitly for undocumented or incompatible responses. Keep public report/assertion helpers generic over their payloads. ESLint must run with zero errors and zero warnings.

Organize API code with DDD domain/application/infrastructure layers. Use Axios from Node for API tests; do not use browser fixtures or Playwright's `request` fixture. Keep interfaces and validators separate, and reusable parsing/formatting in `utils/`.

Keep API service URLs in environment configuration, not source code. Require `SERVEREST_BASE_URL`; use ignored `.env` locally and `.env.example` as the template. Configure GitHub Actions repository secrets `SERVEREST_BASE_URL_DEV`, `SERVEREST_BASE_URL_HMG`, and `SERVEREST_BASE_URL_PRD`; pull requests targeting `develop` must always use the DEV secret. Do not run the mutating API suite against PRD.

Do not commit, push, merge, or change remote GitHub protection settings unless explicitly requested.
