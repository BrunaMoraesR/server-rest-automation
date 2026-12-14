# Claude Repository Instructions

Read `../docs/ia/DOCTRINE.md` completely at the start of every task. The doctrine is the vendor-independent source of truth for this repository.

Use its Playwright/POM structure, TypeScript, fixture, API client, test isolation, synchronization, validation, and Git safety rules. Do not modify protected published tests without explicit chat authorization and a GitHub issue recording the test, reason, date, and author.

Do not use `unknown` or `any` as TypeScript types. Map Swagger/OpenAPI responses by operation and status to specific contracts, validate them at runtime, and throw explicitly when a status or body is undocumented or incompatible. Public report/assertion helpers must preserve payload types with generics.

For APIs, follow the doctrine's DDD layers, use Axios from Node without browser/request fixtures, keep interfaces separate from validators, and place reusable parsing/formatting helpers in `utils/`.

Keep service URLs in environment configuration, never hard-coded in source. Require `SERVEREST_BASE_URL`; load it from local `.env` (ignored) and use `.env.example` as the template. Configure GitHub Actions repository secrets `SERVEREST_BASE_URL_DEV`, `SERVEREST_BASE_URL_HMG`, and `SERVEREST_BASE_URL_PRD`; pull requests targeting `develop` always use the DEV secret. Never run the mutating API suite against PRD.

Do not commit, push, merge, or change external GitHub settings without explicit authorization.
