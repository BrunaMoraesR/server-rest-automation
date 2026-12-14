# Business Rules

This document records the users API behavior represented by the local operation contracts, runtime validators, and automated tests. ServeRest wire-level paths, JSON property names, and response messages remain in Portuguese because they are part of the external API contract.

## User data

A user write request contains `nome`, `email`, `password`, and `administrador`. The user response also contains `_id`. The response validator requires the user fields and identifier to be strings; `administrador` is the string enum `"true"` or `"false"`.

The current lifecycle test expects a newly created `_id` to contain 16 alphanumeric characters. The API response contract itself validates `_id` as a string.

## List and filter users

`GET /usuarios` returns a collection in `usuarios` and its count in `quantidade`. The supported filters are `_id`, `nome`, `email`, `password`, and `administrador`; the administrator filter accepts only `"true"` or `"false"`.

The current tests verify that:

- A matching `_id` returns one user and a consistent `quantidade`.
- Combining supported filters for a user returns that user; filters that do not match return an empty collection.
- A valid filter with no matching user returns `{ "quantidade": 0, "usuarios": [] }`.
- An invalid email filter, an administrator value outside its enum, an undocumented query parameter, or a nested object used as a text filter returns HTTP 400 with a field-specific validation body.
- Repeated `nome` query parameters with non-matching values return an empty collection.

The response contract also recognizes HTTP 429 as a rate-limit response.

## Create users

`POST /usuarios` accepts the user write fields and returns HTTP 201 with a success message and `_id`. A duplicate email is represented by a documented HTTP 400 response. The operation also recognizes documented HTTP 413 (payload too large), HTTP 415 (unsupported media type), and HTTP 429 (rate limit) responses.

## Retrieve a user by ID

`GET /usuarios/{_id}` returns HTTP 200 with the user when it exists. A missing user is represented by HTTP 400 with a message body. The operation also recognizes HTTP 429.

## Update users

`PUT /usuarios/{_id}` accepts the user write fields. A successful update returns HTTP 200 with a message body. The response contract also permits HTTP 201 with a created-user body when the operation creates a resource. Duplicate-email, payload-too-large, unsupported-media-type, and rate-limit failures are represented by the documented response contracts.

## Delete users

`DELETE /usuarios/{_id}` returns HTTP 200 with a message when deletion succeeds. Deleting a missing user returns HTTP 400. A user associated with a cart cannot be deleted; that HTTP 400 response includes `idCarrinho`. The operation also recognizes HTTP 429.

## Persisted lifecycle

The API lifecycle scenario creates a uniquely named user, retrieves it by ID, updates it, retrieves it again to verify persisted fields, deletes it, and confirms that a subsequent lookup reports the user as missing. If the scenario fails after creation, it attempts cleanup.

## Contract enforcement

Each operation is validated against its status/body contract before the response is exposed to the test. An undocumented status or incompatible body is treated as an explicit contract error, not as a successful response.

## Test environments

Local runs use `SERVEREST_BASE_URL` set to an explicitly selected environment URL. GitHub Actions uses separate repository secrets: `SERVEREST_BASE_URL_DEV`, `SERVEREST_BASE_URL_HMG`, and `SERVEREST_BASE_URL_PRD`. Pull requests targeting `develop` must always use the DEV secret.

The current Playwright API suite creates, updates, and deletes data. It must run only against an approved non-production test environment; the PRD secret must not be used by this mutating suite. HMG and PRD credentials are listed for future workflows that are specifically designed and authorized for those targets.

## Sources

- Local user API interfaces, runtime validators, application use cases, and API/contract tests.
- [ServeRest OpenAPI specification](https://serverest.dev/swagger.json?lang=pt-BR).
