# REST API Automation

Playwright and TypeScript automation for the ServeRest users API. API requests run in Node through Axios; local unit and response-contract checks run as separate Playwright projects.

## Requirements

- Node.js LTS
- npm
- A reachable ServeRest test environment

## Setup

```powershell
npm ci
Copy-Item .env.example .env
```

Set `SERVEREST_BASE_URL` in `.env` to the approved DEV or HMG URL before running API tests. Do not commit `.env` or use production for tests that create, update, or delete data.

For GitHub Actions, configure these repository secrets under **Settings → Secrets and variables → Actions**:

- `SERVEREST_BASE_URL_DEV`
- `SERVEREST_BASE_URL_HMG`
- `SERVEREST_BASE_URL_PRD`

Pull requests targeting `develop` always use `SERVEREST_BASE_URL_DEV`. The current suite mutates API data, so do not run it against PRD; the HMG and PRD secrets are reserved for future workflows explicitly designed and approved for those environments.

Install the browsers if running browser projects:

```powershell
npx playwright install
```

## Validation

```powershell
npm run lint
npm run typecheck
npm test
```

Run an individual Node-only project with:

```powershell
npx playwright test --project=api
npx playwright test --project=unit
npx playwright test --project=contract
```

## Business rules

See [Business Rules](docs/business-rules.md) for the documented users API behavior and response contracts.

## Generated project reference

After the workflow is merged into `develop`, the section below is refreshed automatically for same-repository pull requests targeting that branch. The workflow reads package scripts, test spec paths, and headings from the business-rules document; it does not execute pull-request code.

<!-- BEGIN AUTO-GENERATED PROJECT REFERENCE -->
### Business rule topics

- User data
- List and filter users
- Create users
- Retrieve a user by ID
- Update users
- Delete users
- Persisted lifecycle
- Contract enforcement
- Test environments
- Sources

See [Business Rules](docs/business-rules.md) for operation details.

### Package scripts

| Script | Command |
| --- | --- |
| `test` | `playwright test` |
| `test:single` | `playwright test` |
| `lint` | `eslint . --max-warnings=0` |
| `typecheck` | `tsc --noEmit` |
| `check` | `npm run lint && npm run typecheck && npm run test` |

### API test files

- `tests/api/user-lifecycle.spec.ts`
- `tests/api/users.spec.ts`
<!-- END AUTO-GENERATED PROJECT REFERENCE -->
