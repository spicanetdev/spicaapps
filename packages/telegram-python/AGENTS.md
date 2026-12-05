# AGENTS.md

SpicaApps Telegram adapter for Python was generated from the SpicaDev `python-package` scaffold profile.
It is a library: no server, database or frontend.

## First files to read

1. [README.md](README.md)
2. `.spica/scaffold.json`: generator, profile version, template revision and file digests.

## Commands

```bash
make test
make lint
make build
```

## Boundaries

- Public interface lives in `src/spicanet_telegram/__init__.py`; bump `__version__` and `pyproject.toml` together.
- Tests use the standard library `unittest` runner.
- Never commit secrets. Configuration comes from environment variables, and
  `.env.example` (when present) lists variable names only.
- No deploy workflow is generated. Activating CI/CD, hosting, store submission or signing
  needs an approved follow-up change.
