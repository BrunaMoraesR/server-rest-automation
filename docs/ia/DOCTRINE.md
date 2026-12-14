# DOCTRINE.md - Governance for Playwright Automation

## 1. Repository structure

The standard Playwright layout is:

- `tests/`: Playwright specifications. Add new scenarios without modifying protected tests.
- `pages/`: Page Objects for browser UI workflows.
- `fixtures/`: typed Playwright fixtures and dependency injection.
- `api/`: typed API clients and API-specific helpers.
- `data/`: typed static or generated test data.
- `utils/`: small, reusable utilities that do not belong to a Page Object or API client.
- `docs/ia/`: repository governance documents.
- `.github/workflows/`: CI and validation workflows.

Do not create directories or files merely to match a template. Add a layer only when it is needed by an implementation.

## 2. Architecture

Use Page Object Model (POM) for browser UI interactions:

- A Page Object owns locators and user actions for one page or coherent component.
- Tests describe scenarios, setup, and expected results; they do not duplicate locator strategies.
- A Page Object may expose navigation and domain actions, but should not contain test assertions unless a reusable assertion is part of the component contract.
- API clients follow DDD boundaries: domain interfaces/ports and validation, application use cases, and infrastructure HTTP adapters.
- API tests run in Node with Axios and must not use a browser, Playwright `page`, or Playwright's `request` fixture.
- Keep interfaces and runtime validators in separate modules. Put reusable response parsing and query formatting in `utils/`.
- Map every in-scope OpenAPI response body by operation and status with a specific TypeScript contract and runtime validator. Axios generics do not replace runtime validation; reject undocumented statuses and incompatible bodies with an explicit error.
- Fixtures compose Page Objects, API clients, configuration, and teardown.
- Static configuration belongs in PlayScript configuration or typed environment/config modules, not in individual tests.

## 3. Test organization

- Place Playwright specifications in a discovered test directory with the `.spec.ts` suffix.
- Keep one scenario focused on one behavior.
- Use descriptive test titles and independent setup.
- Prefer Playwright locators and web-first assertions.
- Use `expect` from `@playwright/test`.
- Do not reuse mutable state between tests.
- Clean up resources created by a test, preferably through fixtures or `try/finally`.
- Group Node specs by directory: `tests/api/` for specs that make HTTP requests, `tests/unit/` for local helper/assertion tests, and `tests/contract/` for local response-contract validator tests. Do not add Playwright tags for these groups; keep each project's `testMatch` in `playwright.config.ts` aligned with its directory and exclude all Node test directories from browser projects.

## 4. Before implementation

Before creating or changing a scenario:

1. Read this doctrine.
2. Confirm whether the user wants the whole application/site or one named flow only.
3. If a site and/or OpenAPI specification is supplied, separately confirm whether its scope is the whole site/specification or only the flow and its directly related endpoints.
4. Keep source exploration and generated scenarios strictly within the confirmed scope; do not add adjacent features or unrelated API operations.
5. Inspect the target test and its Git history or publication status.
6. Determine whether the request requires changing an existing test or can be solved with a new test.
7. If an existing test is involved, follow the protected-test authorization process.
8. Identify the required POM, fixture, API client, data, and validation surfaces.
9. Implement only the smallest complete structure required.

When a scope choice is unclear, ask before exploring. A request for one flow is not permission to inspect or generate coverage for the whole application. If the request already names a flow, confirm that as the boundary rather than silently broadening it.

## 5. Protected tests

Tests already published on GitHub are protected.

- Do not modify, rename, move, overwrite, or delete a protected test without explicit authorization.
- Before a modification, identify the exact file and explain the reason.
- Request explicit authorization in the chat.
- Record the reason in a GitHub issue.
- The issue must contain the test name/path, reason, date, and GitHub author.
- Create the issue after authorization and before editing. If issue creation or GitHub access is unavailable, leave the protected test untouched and report the blocker.
- Do not commit, push, merge, or create the issue unless explicitly requested or authorized.
- Markdown restrictions do not replace repository or branch protections. Use required pull requests and required reviews in GitHub settings when enabled externally.
- If no remote or publication status can be verified, treat existing test files as protected by default.

## 6. Dynamic test data

- Generate ephemeral data with a timestamp plus UUID unless a scenario requires deterministic or externally managed values.
- Use `crypto.randomUUID()` and an ISO or sortable timestamp.
- Sanitize and type generated values before using them in URLs, names, or bodies.
- Never use generated secrets or credentials as test data.
- Preserve known cleanup identifiers so created resources can be removed.

## 7. TypeScript

- Type public APIs, fixtures, request bodies, responses, Page Object methods, and generated data.
- Use interfaces or type aliases at module boundaries.
- Do not use `unknown` or `any` as TypeScript types in project code. Map external data to explicit contracts from Swagger/OpenAPI and validate it at runtime; if the schema is missing or cannot be represented safely, stop with an explicit error instead of using an untyped fallback or unsafe cast.
- Public report and assertion helpers that accept or return response payloads must preserve payload types with generics. Use the recursive `ApiJsonValue` model for JSON-shaped values and operation-specific interfaces for concrete response bodies.
- Do not disable TypeScript checking to pass a build.
- Run `tsc --noEmit` before completion.

## 8. ESLint

- ESLint is authoritative for formatting-independent code quality.
- The validation command is `eslint . --max-warnings=0`.
- CI and completion checks treat warnings as errors.
- Do not disable rules globally to make implementation pass.
- Add a narrow local disable only when the rule is demonstrably inappropriate and document the reason.

## 9. Fixtures and dependency injection

- Keep fixture types in named interfaces/types.
- Fixtures may create Page Objects and API clients, but tests should not implement setup shared across scenarios.
- Teardown must be reliable and independent of assertion outcome.
- Reuse fixtures for setup and cleanup only when it reduces complexity.

## 10. API clients

- Organize API code by resource with DDD layers:
  - `domain/` contains resource interfaces/types, repository ports, and runtime validators.
  - `application/` contains use cases that depend on domain ports.
  - `infrastructure/` implements ports and owns Axios HTTP transport/configuration.
- Keep interfaces separate from validators. Keep generic response parsing and query-parameter formatting in `utils/`.
- Use Axios as the HTTP client. Type transport payloads with the recursive JSON value model, then validate each status/body pair against its operation-specific OpenAPI contract before exposing it as a domain response. A TypeScript generic alone is not runtime validation.
- Load environment configuration from `.env` for local runs; keep `.env` ignored and maintain `.env.example` as the safe template.
- Configure the ServeRest host only through the required `SERVEREST_BASE_URL` environment variable. Do not hard-code service URLs or silently fall back to a default URL in code.
- Validate that `SERVEREST_BASE_URL` is present and an absolute HTTP/HTTPS URL before creating the Axios client. Fail with a clear configuration error when invalid or missing.
- In GitHub Actions, configure repository secrets `SERVEREST_BASE_URL_DEV`, `SERVEREST_BASE_URL_HMG`, and `SERVEREST_BASE_URL_PRD`. Pull requests targeting `develop` must always pass `secrets.SERVEREST_BASE_URL_DEV` as `SERVEREST_BASE_URL`; fail clearly if it is missing. Never embed environment URLs in workflows.
- The current API suite mutates remote data and must use an approved non-production environment. Do not run it against PRD; HMG or PRD may only be used by a separately scoped workflow approved for that environment.
- Centralize headers, authentication, timeout, and request error handling in infrastructure configuration.
- Do not hard-code secrets.
- Keep assertions in tests unless a response-validation helper is explicitly a domain contract.
- API scenarios may use Playwright Test as the test runner, but execute as Node HTTP tests: do not use browser fixtures, `page`, or Playwright's `request` fixture.
- Keep API tests isolated from browser projects so API scenarios do not launch browsers or run once per browser.

## 11. Isolation and independence

- Tests must not depend on execution order.
- Avoid shared mutable files, browser state, or remote resources.
- Use isolated credentials, prefixes, or generated resource names.
- Do not assume an application or web server is running unless it is defined by `webServer`.

## 12. Synchronization and assertions

- Prefer Playwright auto-waiting locators and web-first assertions.
- Use fixed sleeps only when no synchronization signal exists and document why.
- Use explicit timeout values only for known environment constraints.
- Assert observable behavior, not implementation details.
- API assertions should verify status, relevant response shape, and resource state.
- Reuse the stateless typed success/failure assertions in `utils/testing/api-result-assertions.ts`; do not recreate equivalent helpers in individual specs. A fixture is for shared setup, dependencies, or teardown, not stateless assertions.
- Every API request in every API spec must run through `runApiRequestStep` in `utils/testing/api-response-report.ts`, creating a named Playwright Test Step and attaching a JSON report containing its expected and actual response (status and body), for both passing and failing cases.
- Expected snapshots must represent the documented contract or scenario expectation; do not copy the actual response into the expected snapshot. For dynamic values, document explicit constraints or known values while preserving the full actual response.
- If an API response differs from the expectation, include a readable field-level difference and expected/actual values in the failing Test Step; preserve the original assertion failure.
- In API report attachments and diagnostics, redact only `password` fields as `[REDACTED]`. Preserve all other values, including tokens and authorization fields, without modification. Assertions must still compare complete values in memory.
- Apply this reporting requirement to all future API specs generated or maintained in this repository. UI-only specs should report their observable UI expectations rather than fabricated API response snapshots.

## 13. Acceptance criteria

An implementation is complete only when:

- It follows the mandatory structure and POM boundaries.
- API calls use Axios in Node and respect the DDD separation above.
- Protected tests remain unchanged unless explicitly approved and recorded.
- TypeScript passes with `tsc --noEmit`.
- ESLint passes with zero errors and zero warnings.
- Relevant Playwright tests pass.
- Generated reports and test artifacts are not committed.
- CI reflects the same validation sequence.

## 14. Review and validation

Run the narrowest relevant validation first, then broader checks:

- `npx playwright test -g "title"` for a specific test title.
- `npx playwright test --project=chromium` for a browser project.
- `npx playwright test tests/api/users.spec.ts --project=api` for the Node-only API suite.
- Copy `.env.example` to `.env` and set `SERVEREST_BASE_URL` before running API tests locally.
- `npm run typecheck`
- `npm run lint`
- `npm run test`

When a validation cannot run, report the exact blocker instead of claiming success.

## 15. Evolution

- Do not introduce new architecture without a concrete need.
- Update this doctrine when a recurring pattern becomes a repository standard.
- If an instruction conflicts with repository integrity or security, stop and explain the conflict.
- This doctrine applies vendor-independently. Copilot, Claude, AGENTS.md, Cursor, and other tooling must reference it rather than create conflicting rules.
- The repository's Copilot scenario-generation agent is `.github/agents/playwright-scenario-builder.agent.md`. It must follow this doctrine, confirm full-application versus specific-flow scope before exploration, and generate only within the confirmed boundary.
