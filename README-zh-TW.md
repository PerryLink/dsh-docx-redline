# dsh-docx-redline

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DeepSeek Harness（DSH）的離線 OOXML（`.docx`）結構巡檢、段落紅線對比、單次精確文字替換與關係完整性校驗外掛，全程於本地完成並輸出可稽核的雜湊證據。

![dsh-docx-redline 工具卡片](docs/assets/dsh-docx-redline-tool-card-2026-12-13.png)

## 簡介

`dsh-docx-redline` 圍繞合約與公文 `.docx` 歸檔提供 6 個確定性本地工具：逐 ZIP 部件 SHA-256 雜湊與 13 項結構計數、拆包/回封往返零漂移驗證、LCS 段落純文字紅線差異、fail-closed 單一 `w:t` 節點替換、既有修訂（`w:ins`/`w:del`）與作者統計，以及 `document.xml.rels` 關係完整性檢查。

## 快速上手

1. 在 DSH 工作區安裝外掛：

```bash
dsh plugin --profile <name> add dsh-docx-redline
```

2. 建置並執行內建範例：

```bash
pnpm build && node samples/quickstart/run.mjs
```

3. 首次對話範例：`用 doc_inspect 檢查 ./contract-v1.docx，再與 ./contract-v2.docx 執行 redline_diff 段落紅線對比`。

![dsh-docx-redline 快速上手範例](docs/assets/quickstart.png)

## 核心能力

- **部件級巡檢與內容尋址去重**：`doc_inspect` 計算每個 ZIP 部件 SHA-256 與 13 項結構指標，按整包雜湊自動去重存檔至 `originals/`。
- **往返一致性驗證**：`doc_roundtrip` 複製並解包比對各部件雜湊，回傳 `zero_diff` 與 `parts_compared`。
- **段落級 LCS 紅線對比**：`redline_diff` 計算兩份文件段落純文字差異。
- **Fail-Closed 單節點替換**：`doc_replace_text` 僅於精確命中單一 `w:t` 節點時替換並輸出至 `outputs/`，不覆寫原件。
- **修訂摘要與關係檢查**：`doc_change_summary` 統計 `w:ins`/`w:del` 與作者；`doc_relationship_check` 檢核 `r:id`/`r:embed`/`r:link` 引用完整性。

## 工作原理

![dsh-docx-redline 工作流程圖](docs/assets/dsh-docx-redline-flow-v5-light.svg)

以 `fflate` 在記憶體內解包 `.docx`（附四重 ZIP 防炸彈上限），並由 `fast-xml-parser` 與 `zod` 驗證 OOXML 部件；輸入路徑經 `realpath` 限制在 `DSH_DOCX_INPUT_ROOTS`，寫入產物隔離於 `DSH_DOCX_HOME` 下的 `originals/`、`roundtrip/` 與 `outputs/`。

## 命令、工具與介面

註冊 6 個 DSH 工具，無額外 Web UI 或斜線命令：

| 工具名 | 風險等級 | 作用 |
| --- | --- | --- |
| `doc_inspect` | R1（本地寫入） | 計算部件 SHA-256 與 13 項結構計數並去重入庫 |
| `doc_roundtrip` | R1（本地寫入） | 複製並拆包比對部件雜湊，回傳 `zero_diff` |
| `redline_diff` | R0（唯讀） | 基於 LCS 計算兩份文件段落純文字差異 |
| `doc_replace_text` | R1（本地寫入） | 單一精確 `w:t` 節點替換並輸出至 `outputs/` |
| `doc_change_summary` | R0（唯讀） | 統計 `w:ins` / `w:del` 修訂數與作者 |
| `doc_relationship_check` | R0（唯讀） | 檢核 `document.xml.rels` 引用完整性 |

詳見 [docs/configuration.md](docs/configuration.md)。

## 設定

無 Schemastery 設定鍵，執行期路徑透過環境變數控制：

| 環境變數 | 預設值 | 說明 |
| --- | --- | --- |
| `DSH_DOCX_HOME` | `$DSH_HOME/storages/dsh-docx-redline` | 本地儲存根目錄，含 `originals/`、`roundtrip/`、`outputs/` |
| `DSH_DOCX_INPUT_ROOTS` | 目前工作目錄（cwd） | 允許讀取的輸入根目錄清單，讀取前執行 `realpath` 校驗 |

詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純本地零網路**：不發起外部網路請求，不上传文件內容。
- **路徑邊界與 ZIP 上限**：最多 1000 個條目、單條目 4 MB、總解壓 32 MB、超過 1 MB 條目壓縮比不超過 100。
- **已知範圍**：`redline_diff` 僅輸出純文字 LCS 差異，不寫入 OOXML 修訂標記；`doc_replace_text` 遇 0 處、多處或跨節點匹配即中止。

## 相容性

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

執行期相依：`fast-xml-parser`、`fflate`、`zod`。

## 擴充與進階

- **合約審閱串接**：依序執行 `doc_inspect`、`doc_relationship_check` 與 `doc_replace_text`。
- **多專案隔離**：透過 `DSH_DOCX_INPUT_ROOTS` 與 `DSH_DOCX_HOME` 隔離不同稽核工作區。

## FAQ

**為何 `doc_replace_text` 回報跨節點（cross-run）錯誤？**
Word 常將同一片語拆散至多個 `w:t` 節點，為避免破壞排版與 XML 結構，工具採 fail-closed 策略拒絕跨節點替換。

**`redline_diff` 會產生帶修訂批註的新 `.docx` 嗎？**
不會。`redline_diff` 為唯讀工具，僅輸出純文字段落差異清單。

**重複執行 `doc_inspect` 會重複佔用空間嗎？**
不會。依整包 SHA-256 去重。

## 生態與互通

可與 `dsh-contract-suite`、`dsh-legal-clause`、`dsh-deliverables` 協同運作。完整清單見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run check
```

採用 [Apache-2.0](LICENSE) 授權條款發布。

<!-- automd:footer -->
<!-- /automd:footer -->
