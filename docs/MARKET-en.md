# DOCX inspect & text diff (dsh-docx-redline)

Offline OOXML (`.docx`) structural inspection, byte-exact round-trip verification, LCS paragraph redline diffing, fail-closed single-run text replacement, and relationship integrity checking with auditable per-part SHA-256 evidence.

## What It Solves

- **Per-part inspection & deduplication**: `doc_inspect` hashes every ZIP part with SHA-256, records 13 structural counts, and deduplicates copies under `originals/`.
- **Round-trip verification**: `doc_roundtrip` unpacks and compares per-part hashes, returning `zero_diff` evidence.
- **Paragraph redline diff**: `redline_diff` computes LCS diffs across two `.docx` versions.
- **Fail-closed single-run replace**: `doc_replace_text` patches only an exact single `w:t` run into `outputs/` without modifying originals.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-docx-redline
```

First prompt to try:

> Inspect `./contract-v1.docx` with `doc_inspect` and run `redline_diff` against `./contract-v2.docx`.

(Bundled sample: `samples/quickstart/input/contract-v1.docx`)

## Core Tools & Configuration

- 6 tools: `doc_inspect` (R1), `doc_roundtrip` (R1), `redline_diff` (R0), `doc_replace_text` (R1), `doc_change_summary` (R0), `doc_relationship_check` (R0).
- Environment variables: `DSH_DOCX_HOME` (default `$DSH_HOME/storages/dsh-docx-redline`), `DSH_DOCX_INPUT_ROOTS` (default `cwd`).

## Privacy & Boundaries

- Offline only with strict ZIP bomb caps (1,000 entries, 4 MB/entry, 32 MB total inflate, max ratio 100 for >1 MB entries).
- `redline_diff` emits plain-text LCS diffs (no OOXML markup writes); `doc_replace_text` fails closed on 0, >1, or cross-run matches.
