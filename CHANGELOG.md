# Changelog

## [2.1.2] - 2026-12-08

### Fixed

- Advance the source cursor when reading a reused binary buffer view.
- Make map storage safe for keys such as `__proto__` and `constructor`.
- Keep structural-key map `get`, `has`, and `remove` operations consistent.

### Tests

- Add regression coverage for binary-buffer views, map edge cases, and TUP buffer lifecycle.

## [2.1.1] - 2026-12-08

### Changed

- Avoid duplicate UTF-8 encoding for strings and reuse text codec instances.
- Reduce map size enumeration, list decode allocations, and TUP buffer copies.
- Add regression coverage for the stream performance optimizations.

## [2.1.0] - 2026-12-08

### Added

- Browser-compatible Tars/TUP serialization and deserialization.
- `BinBuffer.toUint8Array()` and `BinBuffer.toArrayBuffer()`.
- `ArrayBuffer`, `Uint8Array`, and Node.js `Buffer` input support.
- Browser-runtime, binary-buffer, and wire-format compatibility tests.

### Changed

- `BinBuffer` now uses `Uint8Array` and `DataView` internally.
- Removed the runtime requirement for Node.js `assert` and `util` modules.
- Added the `browser` package entry while keeping the existing Node.js entry points.

### Compatibility

- Existing Node.js APIs, including `toNodeBuffer()`, `toNodeBufferUnSafe()`, and `writeNodeBuffer()`, remain available.
- Tars wire-format encoding remains unchanged.
