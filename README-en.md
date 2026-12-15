<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/dsh-docx-redline-tool-card-2026-12-13.png" width="100%" alt="dsh-docx-redline real tool-result card: the doc_inspect call expanded in the DeepSeek Harness Web UI, showing its input arguments and the tool's real output">

<sub>Real screenshot (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): the Web UI rendering of the <code>doc_inspect</code> tool result — the absolute path of <code>samples/quickstart/input/contract-v1.docx</code> as input and the tool's genuine package-structure summary as output (<code>(3760 B): p=11 tbl=1 hdr=1 ftr=1 fields=1</code>); the same turn also made a real second <code>doc_inspect</code> call (contract-v2.docx, 3904 B, 12 paragraphs), <code>doc_change_summary</code> (3 tracked revisions: 2 insertions / 1 deletion) and <code>redline_diff</code> (paragraph diff +2 / -1). The session is a fixture built from the real tool output and loaded by the host, not a mockup.</sub>

# dsh-docx-redline

Current version `0.2.10`.

**Inspect DOCX structure, verify a part-wise identical roundtrip, and diff two versions paragraph by paragraph — entirely local, no network.**

A DOCX structure-inspection and text-diff plugin for DeepSeek Harness: it reads local `.docx` OOXML packages, returns per-part SHA-256 plus 13 structure counts, and adds roundtrip verification, revision summaries, relationship checks and single-run text replacement when you need them.

Last verified on DeepSeek Harness `dsh-v0.3.0-rc.1` (2026-12-12).

[Install](#three-step-setup) · [Configuration](#configuration) · [FAQ](#faq) · [简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-%3E%3D0.2.1--rc.3%20%3C0.4.0%20%7C%7C%20%3E%3D0.2.3--0%20%3C0.3.0--0-4B67B4?style=flat-square&labelColor=2B3245)](#compatibility)
[![npm](https://img.shields.io/npm/v/dsh-docx-redline?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-docx-redline)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-docx-redline/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-docx-redline/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0%20%3C25-339933?style=flat-square&labelColor=2B3245)](#compatibility)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-docx-redline?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-docx-redline/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-docx-redline?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-docx-redline)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-docx-redline?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-docx-redline?ref=badge)
[![DSH Market](https://img.shields.io/badge/DSH_Market-listed-4B67B4?style=flat-square&labelColor=2B3245)](https://dsh.market/)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-docx-redline)

```sh
dsh plugin --profile <profile> add dsh-docx-redline
```

</div>

<sub>Community plugin, not affiliated with DeepSeek. Canonical repository: <https://github.com/PerryLink/dsh-docx-redline>; same-name repositories under other accounts are not affiliated. Apache-2.0; Gitee is a mirror.</sub>

> **Status: alpha / public-synthetic / partial / not counted / not GA; active again since 2026-11-01.** No customer evidence, customer data, or production-readiness claim.

## What it is

`dsh-docx-redline` reads a local `.docx` (an OOXML ZIP package) and returns per-part SHA-256 plus 13 structure counts. When needed it copies the package for a part-wise identical roundtrip check, performs a paragraph-level text diff between two inspected documents, counts `w:ins` / `w:del` revisions, checks package relationship integrity, and replaces one `w:t` text run under a **single exact match**. All six tools are namespaced `doc_` / `redline_`; there is no network access, no model call and no upload, and the original file is never modified.

- **Good for**: comparing body text between two versions of a contract or official document; confirming a received `.docx` is structurally complete (paragraphs, tables, headers/footers, comments, fields, bookmarks); replacing one piece of text inside a controlled boundary while keeping the original.
- **Not for**: producing tracked changes or accepting/rejecting revisions (this package writes no tracked changes); scanned PDFs or images; encrypted documents; `.doc` (97-2003 binary).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/dsh-docx-redline-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/dsh-docx-redline-flow-v5-light.svg" width="100%" alt="dsh-docx-redline structure: a local DOCX passes the path gate and ZIP limits; doc_inspect returns per-part SHA-256 and 13 counts; doc_roundtrip compares the same parts and lands on zero_diff">
</picture>

## Three-step setup

1. **Install** (pick one channel):

   ```sh
   # npm channel (recommended, published releases)
   dsh plugin --profile <profile> add dsh-docx-redline
   # git channel (latest main; lib/ is not committed, run pnpm install && pnpm build first)
   dsh plugin --profile <profile> add github:PerryLink/dsh-docx-redline
   # tarball channel: pnpm pack in this repo, then
   dsh plugin --profile <profile> add ./dsh-docx-redline-<version>.tgz
   ```

   The npm package ships the built `lib/`; the git channel is a source snapshot with `lib/` gitignored — build before installing.

2. **Minimal config**: defaults work — `cordis.patch.yml` inserts a single row (`id: dsh-docx-redline`) and there are no Schemastery config keys; the only knobs are environment variables (see Configuration).

   ```yaml
   - insert:
       - id: dsh-docx-redline
         name: 'dsh-docx-redline'
   ```

3. **Verify it mounts**:

   ```sh
   dsh --profile <profile> --dump-config | grep dsh-docx-redline
   pnpm build && node samples/quickstart/run.mjs
   ```

   ```
   $ node samples/quickstart/run.mjs
   doc_inspect            DOC-1 parts=9 p=11 tbl=1 hdr=1 ftr=1 comments=1 fields=1 bookmarks=1 warnings=0
   doc_relationship_check relationships=6 referenced=3 external=1 issues=0
   doc_roundtrip          DOC-1 zero_diff=true parts_compared=9
   redline_diff           DOC-1 → DOC-2 added=2 removed=1 hunks=3
   ok: quickstart finished (6 tool calls, roundtrip byte-identical per part)
   ```

   `node samples/quickstart/run.mjs` runs the shipped synthetic contract through inspect → relationship_check → roundtrip → change_summary → diff and compares the result with the golden `samples/quickstart/expected/result.json`.

**Uninstall**: `dsh plugin --profile <profile> remove dsh-docx-redline` (or delete the row from the profile patch).

<details>
<summary>Install from the DSH Desktop marketplace</summary>

All PerryLink plugins can be browsed in the built-in DSH Desktop marketplace: **Marketplace → Sources → Add source → paste** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ select**. Installation still goes through the marketplace's npm identity check and your confirmation.

</details>

## Core capabilities

- **Structure inspection** — `doc_inspect` reads a local `.docx` ZIP/XML, stores the original, and returns per-part SHA-256 plus 13 counts: paragraphs, tables, table rows/cells, headers/footers, footnotes, comments, fields, bookmarks, numbered paragraphs, sections and styles. The same file is deduplicated by SHA-256, so a repeat inspection returns `existing: true`.
- **Part-wise roundtrip** — `doc_roundtrip` copies the package, unpacks input and output separately, and compares every part hash; it returns `zero_diff`, `parts_compared`, missing/extra parts and hash mismatches. It never compares a file with itself.
- **Paragraph-level diff** — `redline_diff` runs an LCS paragraph comparison over two inspected documents and returns added/removed paragraph counts plus ordered hunks; read-only, no OOXML writes and no Word tracked changes.
- **Revision summary** — `doc_change_summary` counts `w:ins` / `w:del` and the per-author distribution; it only counts and never accepts or rejects revisions.
- **Relationship integrity** — `doc_relationship_check` verifies that every `r:id` / `r:embed` / `r:link` in `document.xml` is declared in `document.xml.rels` and that internal target parts exist; external targets are counted separately. It reports, never repairs.
- **Limited replacement** — `doc_replace_text` replaces exactly one `w:t` run in `word/document.xml` and writes a new file under `outputs/`; zero or multiple matches and cross-run text fail closed, and the generated WML is validated before writing.
- **Local only** — the source contains no HTTP / DNS / WebSocket calls; no network, no model call, no upload, and originals are never modified.

### Tool surface

Tool names are the stable API (kept in English to match runtime output); descriptions are localized.

| Tool | Purpose | Risk |
|---|---|---|
| `doc_inspect` | Read a local `.docx` ZIP/XML, store the original, and return per-part SHA-256 plus structure counts (paragraphs, tables, table rows/cells, headers/footers, footnotes, comments, fields, bookmarks, numbered paragraphs, sections, styles) | R1 local write (stores original) |
| `doc_roundtrip` | Copy the package, unpack both sides and compare every part hash; return a part-wise identical report (`zero_diff` / `parts_compared` / missing / extra / hash mismatch) | R1 local write |
| `redline_diff` | Text-level paragraph diff (LCS) between two inspected documents: added/removed paragraphs and ordered hunks; no OOXML writing | R0 read-only |
| `doc_replace_text` | Replace one exact `w:t` text run in `word/document.xml` and write a new file under `outputs/`; fail closed when the text is not unique or spans runs | R1 local write |
| `doc_change_summary` | Count `w:ins` / `w:del` revisions and authors; no accept/reject | R0 read-only |
| `doc_relationship_check` | Check that `r:id` / `r:embed` / `r:link` are declared in `document.xml.rels` and internal target parts exist; report only, no repair | R0 read-only |

### Inputs & outputs

**Inputs**:

- A local `.docx` (OOXML ZIP package; saved by Word / WPS).
- Input roots are controlled by `DSH_DOCX_INPUT_ROOTS` (several entries separated by the platform path delimiter; defaults to the host process cwd). Paths are resolved with `realpath` and must stay inside a configured root.
- ZIP safety limits: ≤1000 entries, ≤4 MB per entry after decompression, ≤32 MB total uncompressed, compression ratio ≤100 (for entries above 1 MB); so a single file must be clearly below 32 MB uncompressed.
- Shipped samples: `samples/quickstart/input/contract-v1.docx` and `contract-v2.docx` (about 4 KB each; a synthetic contract with fictional parties and amounts, no customer document).

**Outputs**:

- Structure counts and per-part SHA-256, a roundtrip report, revision summaries, a paragraph-level diff, and a new `.docx` for replacements.
- Written under `$DSH_HOME/storages/dsh-docx-redline` (or `DSH_DOCX_HOME`): `originals/` (original copies named by sha256), `roundtrip/` (roundtrip copies) and `outputs/` (replacement artifacts).
- The original file is never modified.

### Examples

Paste this prompt to the assistant (English translation of the shipped demo prompt in `package.json`):

```text
Check the structure of the shipped sample contract, diff it against the final version, and tell me which paragraphs changed and how many revisions there are.
```

You can also run it yourself (a real run; the screenshot comes from this command):

```sh
pnpm build && node samples/quickstart/run.mjs
```

![dsh-docx-redline quickstart illustrative terminal-output render](https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/quickstart.png)

*Real command `node samples/quickstart/run.mjs` on the two shipped synthetic DOCX files: 6 tool calls. The image is a 1:1 render of `samples/quickstart/expected/console.txt`; nothing was re-typed.*

![dsh-docx-redline quickstart illustrative terminal-output render](https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/dsh-docx-redline-demo.gif)

*Illustrative mockup — frames rendered from the real command output; not a screenshot.*

*The animated version of the same run.*

Fixture example: input [`fixtures/public/python-docx/blk-containing-table.docx`](https://github.com/PerryLink/dsh-docx-redline/blob/main/fixtures/public/python-docx/blk-containing-table.docx) (public MIT sample); command `pnpm test`.

Acceptance: `node scripts/acceptance.mjs` produces `ACCEPTANCE.csv` (6 rows; the SKU rows are `counted=false`, the shipped-sample row `PS1-QS01` is `counted=true`):

```csv
req_id,metric,threshold,actual,script,evidence_sha256,pass,source,counted
SKU-01-A01,无改动往返通过率（20 合成）,100%,1,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
SKU-01-A02,结构覆盖（6 类）,6/6,6,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
SKU-01-A03,畸形拒绝率（5 份）,100%,1,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
SKU-01-A04,修订统计（w:ins/w:del）,2/1,2/1,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
SKU-01-A05,OOXML 关系完整性,0 issues,0,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
PS1-QS01,quickstart 样例与金标一致,1/1,1,scripts/acceptance.mjs,1271d470260bec05ea4e2bf2916fb07305e9e4b540ebf65af17a9c9924dcda30,true,synthetic/quickstart,true
```

*The synthetic set contains 20 valid DOCX files (paragraphs, tables, headers/footers, footnotes, comments, fields, bookmarks, numbering, sections, styles) and 5 malformed packages; customer evidence is 0 pairs. See [`EVIDENCE.md`](EVIDENCE.md) and [`APPROVAL-AND-EVIDENCE.md`](APPROVAL-AND-EVIDENCE.md).*

## Configuration

This plugin has no Schemastery config keys: `cordis.patch.yml` inserts a single row and the defaults work. The knobs are environment variables:

| Key | Default | Meaning |
|---|---|---|
| `DSH_DOCX_HOME` | `$DSH_HOME/storages/dsh-docx-redline` | Storage root: `originals/`, `roundtrip/` and `outputs/` live here; falls back to `storages/dsh-docx-redline` under the host process cwd when `$DSH_HOME` is unset |
| `DSH_DOCX_INPUT_ROOTS` | host process cwd | Allowed input roots, several entries separated by `path.delimiter` (Windows `;`, POSIX `:`); validated with realpath |
| `DSH_HOME` | host process cwd | Only used to derive the default `DSH_DOCX_HOME`; ignored when `DSH_DOCX_HOME` is set explicitly |

<details>
<summary>Full mount surface and defaults</summary>

`cordis.patch.yml` (complete):

```yaml
- insert:
    - id: dsh-docx-redline
      name: 'dsh-docx-redline'
```

- The plugin declares `inject = ['tools', 'storageDomain']`: both services must be present or the plugin does not mount; a missing `storageDomain` never degrades silently.
- Tools register on `ctx.tools`; `doc_inspect` writes the original, `doc_roundtrip` writes a copy and `doc_replace_text` writes `outputs/`; the other three tools are read-only.
- `doc_id` is created by `doc_inspect` and stored in the session's `docx` domain `documents` table; a new session or an inspection you skipped leaves no such record.

</details>

## FAQ

<details>
<summary>It will not install or mount. What now?</summary>

Check that `node --version` is ≥24.9 and <25 and that `dsh --version` is within `>=0.2.1-rc.3 <0.4.0 || >=0.2.3-0 <0.3.0-0`, then run `dsh plugin --profile <profile> add dsh-docx-redline`. The host must provide both `tools` and `storageDomain` (hard dependency), otherwise the plugin does not mount. The full error table is in [`TROUBLESHOOTING.md`](TROUBLESHOOTING.md).

</details>

<details>
<summary>Can it damage my document?</summary>

No original writes. `doc_inspect` only copies the original into `originals/`, `doc_roundtrip` only writes a `roundtrip/` copy and `doc_replace_text` only writes a new file under `outputs/`. Replacement requires the target text to be **unique** in `word/document.xml`; zero or multiple matches and cross-run text fail closed, and the generated WML is validated before writing.

</details>

<details>
<summary>Does it handle .doc, PDF, encrypted documents or scans?</summary>

No. Only standard `.docx` (OOXML ZIP package, saved by Word/WPS) is supported; `.doc` (97-2003 binary), PDF, encrypted documents and image-only scans are out of scope. Remove the password first, or save other formats as `.docx`.

</details>

<details>
<summary>The result looks wrong, or it warns about missing headers/footers. Why?</summary>

Check `warnings` first: a missing header/footer part, fields, bookmarks, numbering or comments is reported individually. The diff is **paragraph-level text**, not character-level revisions; deleted text (`w:delText`) is not part of the current body. `doc_relationship_check` only reports `E_DOC_REL_UNRESOLVED` / `E_DOC_REL_MISSING_PART` and does not repair — opening and re-saving in Word usually fixes the relationships.

</details>

<details>
<summary>Where is my data stored? Is anything uploaded?</summary>

Only `$DSH_HOME/storages/dsh-docx-redline` (or `DSH_DOCX_HOME`): original copies, roundtrip copies and `outputs/*.docx`. The source has no network calls; nothing is uploaded and no model is called. The repository contains only public/synthetic fixtures, no customer data.

</details>

## Security boundaries

- **Read scope**: only the `.docx` files you explicitly pass under `DSH_DOCX_INPUT_ROOTS` (default cwd); paths are `realpath`-resolved and checked, and an escape returns `E_DOC_PATH_NOT_ALLOWED`.
- **Write scope**: only the `dsh-docx-redline` storage root (`originals/`, `roundtrip/`, `outputs/`); originals are never modified.
- **No network**: no HTTP / DNS / WebSocket calls in the source; no external systems and no upload.
- **ZIP-bomb guard**: every read goes through `safeUnzip()` with pre-decompression limits (>1000 entries, >4 MB per entry, >32 MB uncompressed, ratio >100 → `E_DOC_ZIP_LIMIT`), and actual sizes are re-checked after inflate.
- **Fail-closed replacement**: `doc_replace_text` accepts only a single exact match; function-form replacement keeps `$&`, `$1` and similar patterns literal; the generated WML is validated with `XMLValidator` / `XMLParser` and rejected before writing when invalid.
- **Roundtrip proof**: `doc_roundtrip` unpacks both input and output and compares every part hash instead of comparing a package with itself.
- **Evidence hashes**: original SHA-256, per-part SHA-256 and the record-level `evidence_sha256` are all reproducible.
- **Risk levels**: tools that write are R1 (local write), read-only tools are R0; see the tool table under Core capabilities.
- **Read-only relationship check**: `doc_relationship_check` returns issues and never modifies the package.

## Permissions & data

```text
read: only the .docx files you name under the input roots; no other directory traversal
write: $DSH_HOME/storages/dsh-docx-redline (originals, roundtrip copies, outputs/*.docx); originals untouched
network: no
external systems: none
```

- Runs locally; no network, no model call, no upload.
- Public/synthetic fixtures only; no customer data or customer evidence.
- Alpha / partial; not counted, no GA or production-readiness claim.
- Actively maintained: work resumed on 2026-11-01; new features and hardening land in alpha releases.

## Known limitations

- **Public/synthetic validation only.** Alpha / partial / not counted / not GA; customer evidence is 0 real double-version DOCX pairs and 0 malformed DOCX files, and E2 doc-core is not shipped. This establishes no customer accuracy, Word/LibreOffice fidelity, redline position accuracy or GA readiness.
- **Text-level, not character-level.** `redline_diff` compares paragraphs as text, not character-level revisions; deleted text (`w:delText`) is not part of the current body.
- **No tracked changes.** It does not generate Word tracked changes and does not accept or reject revisions; `doc_change_summary` only counts `w:ins` / `w:del`.
- **Narrow replacement surface.** `doc_replace_text` handles a single exact `w:t` run; non-unique text, zero matches and cross-run text all fail; comments and fields outside the matched text are left untouched.
- **Relationship check does not repair.** `doc_relationship_check` only reports undeclared references and missing targets; repairing requires a Word re-save or editing the package.
- **Format limits.** No `.doc` (97-2003 binary), PDF, encrypted documents, scans or images; remove the password from encrypted files first.
- **ZIP limits.** ≤1000 entries, ≤4 MB per entry after decompression, ≤32 MB uncompressed, compression ratio ≤100 (for entries above 1 MB); oversized documents must be split first.
- **Input-root limit.** Tools read only files under `DSH_DOCX_INPUT_ROOTS` (default cwd); an out-of-root path is rejected.
- **No UI/client half.** A pure host plugin with no browser UI, preview or comments panel; every result is returned through tool output.

## Compatibility

| Surface | Status |
|---|---|
| Harness | `dsh >=0.2.1-rc.3 <0.4.0 \|\| >=0.2.3-0 <0.3.0-0` |
| Node | `>=24.9.0 <25` |
| Platforms | Anywhere DSH runs; local files only |
| Data | No network, no model call, no upload |

## Ecosystem & quality

- [Gitee mirror](https://gitee.com/perrylink/dsh-docx-redline) (synchronized mirror; GitHub is canonical)
- [dshfind plugin page](https://dshfind.com/plugins/PerryLink/dsh-docx-redline) (installs and ranking)
- [DSH Market](https://dsh.market/) (listed)
- **1024 store channel**: run `npm i -g dsh1024`, then `dsh1024 plugin --profile <profile> add dsh-docx-redline` (counts toward the [deepseek1024.com](https://deepseek1024.com) install ranking)
- Docs: [`TROUBLESHOOTING.md`](TROUBLESHOOTING.md) · [`PRIVACY.md`](PRIVACY.md) · [`SECURITY.md`](SECURITY.md) · [`ACCEPTANCE.csv`](ACCEPTANCE.csv) · [`EVIDENCE.md`](EVIDENCE.md) · [`APPROVAL-AND-EVIDENCE.md`](APPROVAL-AND-EVIDENCE.md)
- Family indexes: [domain index](https://perrylink.github.io/dsh-plugins/) · [checker family](https://perrylink.github.io/zh/checkers/) · [mainline family](https://github.com/PerryLink/dsh-kit)
- Sibling packages: [dsh-ifc-qto](https://github.com/PerryLink/dsh-ifc-qto) · [dsh-legal-clause](https://github.com/PerryLink/dsh-legal-clause) · [dsh-contract-suite](https://github.com/PerryLink/dsh-contract-suite)

Related checkers (each is a separate package with its own rule pack and version; install only the ones you need):

| Package | Why it is relevant |
|---|---|
| [`dsh-gongwen-word-check`](https://github.com/PerryLink/dsh-gongwen-word-check) | Official-document formatting elements. |
| [`dsh-archive-check`](https://github.com/PerryLink/dsh-archive-check) | Archive filing register and retention periods. |
| [`dsh-paper-doc-adapter`](https://github.com/PerryLink/dsh-paper-doc-adapter) | Parsed exam-paper structural consistency. |

## Development

```sh
pnpm install --frozen-lockfile
pnpm build && pnpm lint && pnpm typecheck && pnpm test
pnpm run gate:sku01
node scripts/acceptance.mjs
pnpm run pack:check
node samples/quickstart/run.mjs
```

`pnpm test` builds with `tsc` and then runs `node --test test/*.test.mjs` (docx / public-docx / change-summary / relationships / security / plugin-smoke). `pnpm run gate:sku01` and `scripts/acceptance.mjs` produce/check the acceptance rows.

| Path | Content |
|---|---|
| `src/core/docx.ts` | Types, error codes and ZIP safety limit constants |
| `src/adapters/docx-zip.ts` | OOXML ZIP reads, structure parsing, per-part hashes, replacement, revision summary, relationship check |
| `src/plugin/index.ts` | Host entry: reads env vars, opens the `docx` domain, registers the six tools |
| `src/plugin/storage.ts` | `docx` storage domain (`documents` table) and original-file storage |
| `src/plugin/tools.ts` | Definitions of the six tools |
| `test/` | `node --test` cases |
| `fixtures/public/python-docx/` | 8 public MIT-licensed DOCX samples (with LICENSE / SOURCE) |
| `samples/quickstart/` | Synthetic contract v1/v2, run script and golden output |
| `scripts/` | lint, acceptance, gate, pack check, sample generation and image generator |
| `docs/assets/` | Hero WebPs, structure SVGs and real run captures |

The README hero is now a **real tool-result-card screenshot**, `docs/assets/dsh-docx-redline-tool-card-2026-12-13.png`: the tool's genuine output on the shipped `samples/quickstart` sample was turned by `make-session.mjs` into a host-validated v4 session fixture, rendered by the DSH v0.3.0-rc.1 Web UI in an isolated `DSH_HOME`, and captured with Playwright (2026-12-13; capture pipeline: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). The generated older hero, flow and demo images stay in `docs/assets/` for external links.

The hero and the structure diagram are generated by [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) (Python + Pillow for the hero WebP, hand-written SVG for the structure diagram) and can be re-run; `quickstart.png` is a 1:1 render of `samples/quickstart/expected/console.txt`.

Topics: `deepseek-harness`, `dsh`, `dsh-plugin`, `docx`, `redline`, `docx-inspect`, `perrylink`, `ooxml`, `document`

## Family & thanks

This project is a member of the DeepSeek Harness plugin family maintained by [PerryLink](https://github.com/PerryLink) (all Apache-2.0). If this plugin helps you, **give it a star** — it unlocks nothing, but it makes the next person more likely to find it.

- [@PerryLink](https://github.com/PerryLink) — creator and maintainer: OOXML structure reading, part-wise hash roundtrip, paragraph-level diff, limited `w:t` replacement, revision summaries, package relationship checks and five-language docs.

<details>
<summary>Expand all plugins</summary>

| Plugin | Status |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 FROZEN — see the repo README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRED — see the repo README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 FROZEN — see the repo README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 FROZEN — see the repo README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 FROZEN — see the repo README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 FROZEN — see the repo README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 FROZEN — see the repo README |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 FROZEN — see the repo README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 FROZEN — see the repo README |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 FROZEN — see the repo README |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 FROZEN — see the repo README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 FROZEN — see the repo README |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRED — see the repo README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRED — see the repo README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## License

[LICENSE](LICENSE) (Apache License 2.0) © 2026 PerryLink; see also `NOTICE` and `THIRD-PARTY-NOTICES`.

<p align="center"><sub>Apache-2.0 · community plugin, not affiliated with DeepSeek.</sub></p>
