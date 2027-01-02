# Screenshot Storyboard — dsh-docx-redline

1. **Tool Card (`docs/assets/dsh-docx-redline-tool-card-2026-12-13.png`)**: Show `doc_inspect` + `redline_diff` summarizing structural counts and paragraph changes between `contract-v1.docx` and `contract-v2.docx`.
2. **Quickstart Output (`docs/assets/quickstart.png`)**: Display `pnpm build && node samples/quickstart/run.mjs` output with `zero_diff` and per-part SHA-256 receipts.
3. **Workflow Diagram (`docs/assets/dsh-docx-redline-flow-v5-light.svg`)**: Illustrate `realpath` check → `fflate` ZIP guard → R0 read-only vs. R1 segregated storage (`originals/`, `roundtrip/`, `outputs/`).
4. **Relationship & Change Summary**: Show `doc_change_summary` (`w:ins`/`w:del`) and `doc_relationship_check` results.
