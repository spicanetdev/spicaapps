# spicaapps_sdk (Dart)

Owner: SpicaApps (M26). Private package (`publish_to: none`), version 0.1.0.

Typed surface contracts for the Spicanet Flutter apps: `SurfaceChannel`, `ReleaseEnvironment` and
`SurfaceManifest.fromJson`, which lists every problem instead of stopping at the first one.

Provenance: the manifest shape mirrors the Blueprint planning fixture
`contracts/surface-manifest.example.json` at `spicanet-blueprint@77fcf88749a97ffd85c309436764dd731b02c0cd`,
copied to [`fixtures/surfaces/surface-manifest.v1.json`](../../fixtures/surfaces/surface-manifest.v1.json).
It is PROPOSED, not a canonical wire contract. The Control Plane owns platform contracts.

Consume it by path or Git reference:

```yaml
dependencies:
  spicaapps_sdk:
    git:
      url: https://github.com/spicanetdev/spicaapps.git
      path: packages/spicaapps-dart
      ref: <full commit SHA>
```

```bash
dart pub get
dart analyze
dart test
```
