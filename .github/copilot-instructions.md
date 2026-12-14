# Mandatory repository instruction

Before every task, read `docs/ia/DOCTRINE.md` completely. It is the repository's official, vendor-independent governance document.

Before creating tests, modifying files, creating POMs, fixtures or API clients, generating data, refactoring, changing configuration, or running Git operations, apply the doctrine.

## Mandatory hierarchy

1. Security and repository integrity restrictions.
2. `docs/ia/DOCTRINE.md`.
3. Instructions for the current task.
4. Implementation preferences.

## Protected tests

Do not modify, rename, move, overwrite, or delete tests already published on GitHub without explicit authorization.

Before changing an existing test:

1. Identify the exact test and affected file.
2. Request explicit authorization in chat.
3. Record the reason provided by the user.
4. Create a GitHub issue containing the test, reason, date, and author.
5. Do not alter the test until authorization is confirmed.

Do not commit, push, merge, or modify external GitHub settings without explicit authorization.

# Project instructions

This is a Playwright and TypeScript automation project. Test discovery starts in `./tests` in the current configuration.

## Setup and commands

- Install locked dependencies: `npm ci`
- Configure the local API target by copying `.env.example` to `.env` and setting `SERVEREST_BASE_URL`.
- Install all browsers and system dependencies: `npx playwright install --with-deps`
- Run the suite: `npm test`
- Run the Node-only API suite: `npx playwright test tests/api/users.spec.ts --project=api`
- Run tests by title: `npx playwright test -g "has title"`
- Run one browser project: `npx playwright test --project=chromium`
- Type-check: `npm run typecheck`
- Lint with zero warnings: `npm run lint`
- Run all local quality checks: `npm run check`

## Architecture

- `playwright.config.ts` defines test discovery, browser projects, retries, workers, trace collection, and report output.
- `tests/` contains Playwright specifications. Treat published tests as protected unless explicit authorization is obtained.
- `pages/`, `fixtures/`, `api/`, `data/`, and `utils/` must be created only when needed for a concrete implementation.
- `check-webkit.cjs` is a standalone WebKit smoke check, not part of the Playwright Test suite.
- CI installs Node LTS, dependencies and browsers, then runs Playwright tests and uploads the HTML report.

## Conventions

- Use typed Playwright fixtures and `@playwright/test` assertions.
- Use POM for browser UI work. Organize REST/API code with DDD layers: domain interfaces/ports and validators, application use cases, and infrastructure adapters.
- Use Axios for API calls from Node. API tests may use Playwright Test as the runner but must not use a browser, `page`, or Playwright's `request` fixture.
- Read API service URLs only from environment configuration. For ServeRest, `SERVEREST_BASE_URL` is required; `.env` is local and ignored, `.env.example` is the template, and CI uses the `SERVEREST_BASE_URL_DEV`, `SERVEREST_BASE_URL_HMG`, and `SERVEREST_BASE_URL_PRD` repository secrets. Pull requests targeting `develop` must always use the DEV secret. Never add a hard-coded service URL or fallback.
- The current API suite mutates data; never run it against PRD. Use HMG or PRD only in separately scoped workflows approved for those environments.
- Keep interfaces separate from runtime validators; place reusable response parsing and query formatting in `utils/`.
- Avoid unnecessary `any`.
- Do not use `unknown` or `any` as TypeScript types. Derive operation/status-specific API response contracts from Swagger/OpenAPI and validate status/body pairs at runtime; throw explicitly for undocumented or incompatible responses. Public report/assertion helpers must preserve payload types with generics.
- Prefer isolated data and Playwright auto-waiting assertions.
- Do not commit `test-results/`, `playwright-report/`, `blob-report/`, or browser auth/cache files.
- For requests to derive UI/API scenarios from a website, Swagger/OpenAPI, or a GitHub repository, use the `playwright-scenario-builder` custom agent when available. It must confirm whole-application versus specific-flow scope before exploring and must not generate out-of-scope cases.
- Run the users API suite with `npx playwright test tests/api/users.spec.ts --project=api`; set `SERVEREST_BASE_URL` to select the API environment.
