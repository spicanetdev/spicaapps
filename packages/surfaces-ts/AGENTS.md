# AGENTS.md

SpicaApps surface contracts was generated from the SpicaDev `typescript-package` scaffold profile.
It is an ESM library compiled with `tsc`.

## First files to read

1. [README.md](README.md)
2. `.spica/scaffold.json`: generator, profile version, template revision and file digests.

## Commands

```bash
make install
make test
make build
```

## Boundaries

- Public interface lives in `src/index.ts`.
- Tests use `node:test` on compiled output.
- Never commit secrets. Configuration comes from environment variables, and
  `.env.example` (when present) lists variable names only.
- No deploy workflow is generated. Activating CI/CD, hosting, store submission or signing
  needs an approved follow-up change.
