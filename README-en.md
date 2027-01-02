# dsh-docx-redline

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Offline OOXML (`.docx`) structural inspection, paragraph redline diffing, single-run exact text replacement, and relationship integrity checking for DeepSeek Harness (DSH), with auditable local hash evidence.

![dsh-docx-redline tool card](docs/assets/dsh-docx-redline-tool-card-2026-12-13.png)

## Overview

`dsh-docx-redline` provides 6 deterministic local tools for `.docx` contract and document archives: per-part SHA-256 hashing and 13 structural counts on ingest, round-trip unpack/repack hash verification, LCS-based plain-text paragraph diffing, fail-closed single `w:t` run replacement into an isolated output directory, tracked-change (`w:ins` / `w:del`) and author summarization, and `document.xml.rels` relationship integrity checks. The plugin is currently in `alpha` (public synthetic samples; active maintenance resumed 2026-11-01).

## Quick Start

1. Install the plugin in your DSH workspace:

```bash
dsh plugin --profile <name> add dsh-docx-redline
```

2. Build and run the bundled quickstart sample:

```bash
pnpm build && node samples/quickstart/run.mjs
```

3. Try a first prompt in chat: `Inspect ./contract-v1.docx with doc_inspect and run redline_diff against ./contract-v2.docx`. Then use `doc_roundtrip`, `doc_replace_text`, `doc_change_summary`, or `doc_relationship_check` as needed.

![dsh-docx-redline quickstart example](docs/assets/quickstart.png)

## Core Capabilities

- **Per-Part Inspection & SHA-256 Deduplication**: `doc_inspect` hashes every ZIP part with SHA-256, records 13 OOXML structural counts, and deduplicates stored copies under `originals/`.
- **Round-Trip Zero-Diff Verification**: `doc_roundtrip` copies an archive, unpacks both copies, and compares per-part hashes to report `zero_diff` and `parts_compared`.
- **LCS Paragraph Redline Diff**: `redline_diff` computes Longest Common Subsequence (LCS) diffs over extracted paragraph text across two documents.
- **Fail-Closed Single-Run Replacement**: `doc_replace_text` replaces text only when an exact single `w:t` run matches, validates WML structure, and writes to `outputs/` without mutating originals; it fails closed on 0 matches, >1 matches, or cross-run matches.
- **Tracked-Change Summary & Relationship Audit**: `doc_change_summary` counts `w:ins`/`w:del` nodes and authors; `doc_relationship_check` verifies every `r:id`, `r:embed`, and `r:link` reference against `document.xml.rels`.

## How It Works

![dsh-docx-redline workflow diagram](docs/assets/dsh-docx-redline-flow-v5-light.svg)

Archives are unpacked in memory via `fflate` under strict ZIP bomb limits and parsed/validated with `fast-xml-parser` and `zod`. All input paths are resolved with `realpath` and confined to `DSH_DOCX_INPUT_ROOTS`. Read-only tools (R0) never write to disk, while local-write tools (R1) segregate originals, round-trip copies, and replaced outputs under `DSH_DOCX_HOME` (`originals/`, `roundtrip/`, `outputs/`).

## Commands, Tools & UI

This plugin registers 6 DSH tools and does not add a custom Web UI or slash commands:

| Tool | Risk Level | Purpose |
| --- | --- | --- |
| `doc_inspect` | R1 (local write) | Ingest archive, compute per-part SHA-256 and 13 structure counts, deduplicate by SHA-256 |
| `doc_roundtrip` | R1 (local write) | Copy and unpack both archives, returning `zero_diff` and `parts_compared` |
| `redline_diff` | R0 (read-only) | Compute LCS paragraph plain-text diff between two documents |
| `doc_replace_text` | R1 (local write) | Fail-closed single exact `w:t` run replacement with WML validation to `outputs/` |
| `doc_change_summary` | R0 (read-only) | Count `w:ins` / `w:del` tracked changes and authors |
| `doc_relationship_check` | R0 (read-only) | Verify `r:id` / `r:embed` / `r:link` references against `document.xml.rels` |

See [docs/configuration.md](docs/configuration.md) for full tool schemas, output fields, and error codes.

## Configuration

No Schemastery config keys are exposed; runtime paths are controlled via environment variables:

| Environment Variable | Default | Description |
| --- | --- | --- |
| `DSH_DOCX_HOME` | `$DSH_HOME/storages/dsh-docx-redline` | Storage root containing `originals/`, `roundtrip/`, and `outputs/` |
| `DSH_DOCX_INPUT_ROOTS` | Current working directory (`cwd`) | Allowed input root directories, enforced via `realpath` |

See [docs/configuration.md](docs/configuration.md) for complete environment settings and ZIP safety limits.

## Security Boundaries, Permissions & Known Limitations

- **Offline Only**: Performs zero network calls and keeps all document contents local.
- **Path & ZIP Safety Limits**: Enforces `realpath` confinement to `DSH_DOCX_INPUT_ROOTS`, max 1,000 ZIP entries, max 4 MB per entry, max 32 MB total uncompressed size, and max compression ratio 100 for entries >1 MB.
- **Known Scope Boundaries**: `redline_diff` produces plain-text LCS diffs only and does not write OOXML tracked changes; `doc_replace_text` refuses 0, multiple, or cross-run matches; `doc_change_summary` reports statistics only and does not accept or reject revisions.

## Compatibility

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,946** (2026-10-31 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-docx-redline); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

Runtime dependencies: `fast-xml-parser`, `fflate`, `zod`.

## Extensions & Advanced Usage

- **Contract Audit Pipeline**: Combine `doc_inspect` (baseline fingerprint), `doc_relationship_check` (broken media/link audit), and `doc_replace_text` (controlled single-run patch into `outputs/`).
- **Multi-Project Isolation**: Point `DSH_DOCX_INPUT_ROOTS` to approved contract directories and set a dedicated `DSH_DOCX_HOME` per audit workspace.

## FAQ

**Why did `doc_replace_text` fail with a cross-run error?**
Word frequently splits phrases across multiple `w:t` runs due to formatting or revision history. To preserve OOXML formatting integrity, the tool fails closed instead of guessing across runs; normalize the run or narrow the match string.

**Does `redline_diff` output a redlined `.docx` file?**
No. `redline_diff` is read-only (R0) and returns structured LCS paragraph text diffs without writing `w:ins` / `w:del` markup.

**Does re-running `doc_inspect` on the same file duplicate storage?**
No. Ingested originals are deduplicated by archive SHA-256.

## Ecosystem & Interoperability

`dsh-docx-redline` is part of the PerryLink DSH plugin family and composes cleanly with `dsh-contract-suite`, `dsh-legal-clause`, and `dsh-deliverables`. Browse the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run check
```

Released under the [Apache-2.0](LICENSE) license.

<!-- automd:footer -->
