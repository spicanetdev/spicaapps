# SpicaApps

Multi-surface application toolkit (Blueprint M26). It is not a runtime: no server, database or deployment.

Read [docs/architecture.md](docs/architecture.md) for ownership, packages and boundaries.

- Repository: `spicanetdev/spicaapps`
- Planned origin: `apps.spicanet.net` (not DNS evidence)

## Commands

```bash
make test            # package rules (fast, no network)
make test-packages   # each package's own tests
```

Packages live in `packages/` ([rules](docs/packages.md)); shared synthetic fixtures in
`fixtures/` ([rules](docs/fixtures.md)). Products consume packages by path or Git revision. Nothing
is published to a public registry.

## License

Source code is licensed under [Apache-2.0](LICENSE).
