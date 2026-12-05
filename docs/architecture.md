# SpicaApps architecture

SpicaApps (Blueprint M26) is a toolkit, not a service. It has no server, database, deployment or
customer data, and no product needs it at runtime.

## Ownership (ADR-015)

| Concern | Owner |
| --- | --- |
| Executable scaffold profiles, builds, CI | SpicaDev (`resources/profiles/`) |
| Surface SDKs, channel adapters, typed fixtures, examples | SpicaApps (this repository) |
| Canonical platform contracts and registry | Control Plane (`spicanet-cp/backend/spicanet_contracts`) |
| Domain APIs, content, users, payments | Each product |

SpicaApps never becomes a second contract authority. `@spicanet/surfaces` and `spicaapps_sdk` carry a
PROPOSED surface manifest that mirrors a Blueprint planning fixture. They change only with an approved
R01/R46 contract decision.

## Packages

| Package | Language | Purpose |
| --- | --- | --- |
| [`telegram-ts`](../packages/telegram-ts/README.md) (`@spicanet/telegram`) | TypeScript | Mini App `initData` verification, webhook secret check |
| [`telegram-python`](../packages/telegram-python/README.md) (`spicanet-telegram`) | Python | The same boundary for Django backends |
| [`surfaces-ts`](../packages/surfaces-ts/README.md) (`@spicanet/surfaces`) | TypeScript | Surface manifest validation, release planning (no release execution) |
| [`spicaapps-dart`](../packages/spicaapps-dart/README.md) (`spicaapps_sdk`) | Dart | Surface manifest models for Flutter apps |

## Consumption

Products depend on a package by path or by Git reference pinned to a full commit SHA. Nothing is
published to a public registry. Package versions start at 0.1.0. Bump the version and note the change
in the package README whenever its public interface changes.

## Boundaries

- No real bot accounts, tokens, signing keys or store credentials, in code or in fixtures.
- Telegram identity is trusted only after server-side `initData` verification.
- Release helpers decide and record; they never sign, submit or publish.
- The existing Flutter apps (DROP THE BASS, Samui Love, Zomia, Trip2Fest, Nomad Flow) keep their own
  code. Adopting `spicaapps_sdk` is a per-app change under R42.

## Next work

See the Blueprint prompts R41 (Telegram bot and Mini App pilot), R42 (Flutter app pilot) and
R33 (app generation and release). Each is gated by its own acceptance criteria.
