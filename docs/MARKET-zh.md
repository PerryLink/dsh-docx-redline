# DOCX 检查与文本差异（dsh-docx-redline）

离线 OOXML（`.docx`）结构巡检、往返一致性校验、段落级 LCS 文本红线对比、单节点精确替换与关系完整性核验插件，全程本地执行并输出部件级 SHA-256 证据。

## 解决什么问题

- **结构巡检与去重归档**：`doc_inspect` 计算每个 ZIP 部件的 SHA-256 与 13 项结构计数，按整包哈希自动去重。
- **往返零漂移验证**：`doc_roundtrip` 拆包/回封比对各部件哈希，输出 `zero_diff` 证据。
- **段落红线对比**：`redline_diff` 用 LCS 算法逐段比出两版文档的新增、删除与变更。
- **安全单节点替换**：`doc_replace_text` 仅在精确命中单个 `w:t` 节点时替换并另存至 `outputs/`，绝不覆盖原件。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-docx-redline
```

装完后第一句试试：

> 帮我核对自带样例的合同初稿结构，再和定稿比一比，看改了哪几段、有几处修订。

（自带样例：`samples/quickstart/input/contract-v1.docx`）

## 核心工具与配置

- 6 个工具：`doc_inspect`（R1）、`doc_roundtrip`（R1）、`redline_diff`（R0）、`doc_replace_text`（R1）、`doc_change_summary`（R0）、`doc_relationship_check`（R0）。
- 环境变量：`DSH_DOCX_HOME`（默认 `$DSH_HOME/storages/dsh-docx-redline`）、`DSH_DOCX_INPUT_ROOTS`（默认 cwd）。

## 隐私与边界

- 纯本地零网络，内置 ZIP 防炸弹四重上限（最多 1000 条目、单条目 4 MB、总解压 32 MB、>1 MB 压缩比 ≤ 100）。
- `redline_diff` 输出纯文本 LCS 差异，不写入 OOXML 修订标记；`doc_replace_text` 对跨节点/多处匹配采用 fail-closed 报错。
