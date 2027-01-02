# Changelog

## [Unreleased]

## [0.2.17] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.2.16] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.2.15] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.14] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.13] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.12] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.


## [0.2.11] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.10] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies and docs aligned to the 0.3 line.

## [0.2.9] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-docx-redline-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool results are this plugin's genuine `doc_inspect` / `doc_change_summary` / `redline_diff` output on the two shipped synthetic DOCX samples (v1: 3760 B, 9 parts, 11 paragraphs; v2: 3904 B, 12 paragraphs; 3 tracked revisions: 2 insertions / 1 deletion; paragraph diff +2 / -1). `capture.json` (new) and `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors, assertions and sha256. README version lines synced to 0.2.9. Generated banner/flow/demo images stay in docs/assets. No code/API change.

### Fixed

- Docs: the five README version lines now match `package.json` (0.2.8). The Chinese and English READMEs still declared 0.2.7 and the Spanish, Portuguese and Hindi READMEs carried no version line. No code/API change.

## [0.2.8] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [0.2.7] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.2.6] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.2.5] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.4] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.3] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.2] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.2.1] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.0] — 2026-11-13

### Breaking

- **All six tool names now use underscores, not dots.** The registered surface is `doc_inspect`, `doc_roundtrip`, `redline_diff`, `doc_replace_text`, `doc_change_summary`, `doc_relationship_check`. The DeepSeek provider validates every `tools[].name` against `^[a-zA-Z0-9_-]+$`; a single dotted name invalidated the whole `tools` array (`Invalid 'tools[N].name'`), so requests carrying the tools could not succeed. **Migration:** rewrite each pre-0.2 tool name by replacing its `.` with `_` — namespaces (`doc` / `redline`), parameters, outputs, permission levels and behaviour are unchanged — then update prompts, scripts, saved tool calls and permission allowlists. There is no dotted alias in 0.2.0. Under this package's compatibility promise a breaking tool-surface change requires a minor bump, hence 0.1.1 → 0.2.0.
- Added `test/tool-name-wire.test.mjs`: every registered tool name must match `^[a-zA-Z0-9_-]+$`, must not contain a dot, must keep its `doc_`/`redline_` namespace, and names must be unique — a regression test for this class of provider rejection.

### Fixed

- Resolve internal relationship targets relative to `word/document.xml`, including `.` and `..` segments, before checking package parts. Valid parent-relative targets no longer produce false missing-part reports on Windows or POSIX hosts.

## [0.1.0] — 2026-11-02

### Stable

- First non-alpha release: the CLI surface and the tool names in this package are now
  covered by a compatibility promise (breaking changes require a minor bump).
- Ships a quickstart sample, a one-line prompt, a permission block and real captures,
  so the package can be tried without reading the source.

## [0.1.0] — 2026-11-01

### Security / Fixes

- Pre-extraction limits on every zip read (entry count, per-entry and total size, compression ratio), function-form text replacement that cannot inject OOXML, and part-wise roundtrip verification instead of a self-comparing hash.


### Security

- Every DOCX read now goes through `safeUnzip()` with pre-decompression limits (1000 entries, 4MB per entry, 32MB total, 100:1 compression above 1MB) and throws `E_DOC_ZIP_LIMIT`; actual sizes are re-checked after inflate. This covers all six former `unzipSync` call sites.
- `doc_replace_text` uses a function replacement so `$&`, `$1` and `` $` `` stay literal, validates the generated WML with `XMLValidator`/`XMLParser`, and fails before writing.
- `doc_roundtrip` now unpacks both packages and compares every part instead of treating whole-file SHA equality as proof; the output and stored record add `extra_parts`.

### Changed

- READMEs, package description and architecture docs now say "part-wise identical" instead of "byte-exact".

### Tests

- Added `test/security.test.mjs` (5.5KB/5MB ZIP bomb, all six readers, three replacement payloads, part-wise roundtrip). `node --test test/*.test.mjs`: 27/27.

## [Unreleased]

### Added

- `doc_relationship_check`: OOXML package relationship integrity — every `r:id`/`r:embed` in `document.xml` must be declared in `document.xml.rels`, and every internal target part must exist in the zip. Verified by `node --test test/*.test.mjs` (22/22).

## [Unreleased]

### Added

- `doc_change_summary`: tracked-revision summary for a local DOCX — insertion/deletion counts and per-author totals from OOXML WML `w:ins` / `w:del`. Read-only; it does not accept or reject revisions. Verified by `node --test test/*.test.mjs` (18/18).

## [0.1.0-alpha.9] — 2026-11-01

### Changed

- Documentation: five-language fixture/acceptance links now resolve on npm; added specific related-checker/tool links.
- Marketplace metadata: taxonomy category, archetype, domains and status; docs page now shows the same.

All notable changes to `dsh-docx-redline` are documented here. The format follows Keep a Changelog; this project uses alpha versions.

## [0.1.0-alpha.8] — 2026-11-01

### Added

- Five-language READMEs: English, 简体中文, Español, Português, हिन्दी.
- Local workflow SVG at `docs/assets/dsh-docx-redline-flow.svg`.
- Family cross-links (domain index, checker family, `perrylink-dsh-kit`), compatibility, permissions, and related-work sections.
- Standard repository files: `SECURITY.md`, `PRIVACY.md`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, and `icon.svg`.

### Changed

- README aligned with the PerryLink DSH checker/plugin family style; package remains public/synthetic, alpha, not GA.

### Maintenance

- 2026-11-01: active again — feature work, hardening and fresh evidence resumed.

## [Earlier]

Earlier alpha builds are available from npm and GitHub Releases; this file starts at the family-standard documentation wave.
