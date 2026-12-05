# Packages

One folder per package. `make test` enforces these rules for every package:

- a manifest: `package.json`, `pyproject.toml` or `pubspec.yaml`;
- a version;
- private distribution: `"private": true`, `Private :: Do Not Upload` or `publish_to: none`;
- `README.md` with the owner, public interface and provenance;
- tests in `test/` or `tests/`.
