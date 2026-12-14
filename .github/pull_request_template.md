## Summary

Describe the purpose and user-visible impact of this pull request.

## Files created

List every new file and explain why it was added.

## Files changed or renamed

List every modified or renamed file and summarize the change.

## Business rules and contracts

- [ ] Business rules and external API contracts are documented accurately.
- [ ] No ServeRest wire-level route, property, or response message was changed unintentionally.

## Validation

- [ ] `npm run lint`
- [ ] `npm run typecheck`
- [ ] Relevant Playwright projects
- [ ] Generated README section is current

## Related issue

Use a closing reference when applicable, for example `Closes #123`, `Fixes #123`, or `Resolves #123`. After the labeling workflow is available on `develop`, a closing issue reference automatically adds the `risk` label. Apply it manually to the initial bootstrap pull request if needed.

## Risk assessment

Describe compatibility, data, and environment risks. Do not run mutating API tests against production.

## Labels

Apply the labels that describe this change, such as `documentation` or `enhancement`. The `risk` label is applied automatically when a closing issue reference is present.
