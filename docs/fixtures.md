# Fixtures

Typed, labeled fixtures shared by package tests. Fixture data is synthetic: no customer data,
real tokens or production identifiers.

| File | Used by | Provenance |
| --- | --- | --- |
| [telegram/init-data.v1.json](../fixtures/telegram/init-data.v1.json) | `telegram-ts`, `telegram-python` | Generated with a fake bot token by an independent implementation of Telegram's documented algorithm. |
| [surfaces/surface-manifest.v1.json](../fixtures/surfaces/surface-manifest.v1.json) | `surfaces-ts`, `spicaapps-dart` | Copy of Blueprint `contracts/surface-manifest.example.json` at `77fcf88749a97ffd85c309436764dd731b02c0cd` (PROPOSED). |
