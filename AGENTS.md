# AGENTS.md

SpicaApps was generated from the SpicaDev `monorepo-toolkit` scaffold profile.
It is a package toolkit, not a service.

## First files to read

1. [README.md](README.md)
2. `.spica/scaffold.json`: generator, profile version, template revision and file digests.

## Commands

```bash
make test
make test-packages
```

## Boundaries

- Every package is private, versioned, documented and tested (`make test` enforces it).
- Do not add a server, database or deploy pipeline.
- Do not duplicate contracts owned by another repository; depend on the owner instead.
- Never commit secrets. Configuration comes from environment variables, and
  `.env.example` (when present) lists variable names only.
- No deploy workflow is generated. Activating CI/CD, hosting, store submission or signing
  needs an approved follow-up change.
