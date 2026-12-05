# @spicanet/surfaces (TypeScript)

Owner: SpicaApps (M26). Private package (`"private": true`), version 0.1.0.

## Public interface

- `SurfaceManifest`, `SurfaceChannel`, `ReleaseEnvironment` and `ReleaseRequest` types.
- `validateSurfaceManifest(input)` returns every problem: schema version, UUIDs, channel, locales,
  release approval for production, and secret-like keys.
- `planRelease(manifest, request)` decides whether a release may proceed. It never performs one.

Provenance: the shape mirrors the Blueprint planning fixture `contracts/surface-manifest.example.json`
at `spicanet-blueprint@77fcf88749a97ffd85c309436764dd731b02c0cd`, copied to
[`fixtures/surfaces/surface-manifest.v1.json`](../../fixtures/surfaces/surface-manifest.v1.json).
It is PROPOSED, not a canonical wire contract. The Control Plane owns platform contracts, so this
package changes only with an approved R01/R46 decision.

```bash
pnpm install && pnpm test && pnpm build
```
