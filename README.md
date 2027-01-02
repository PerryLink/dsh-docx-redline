# dsh-docx-redline

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DeepSeek Harness（DSH）的离线 OOXML（`.docx`）结构巡检、段落红线对比、单次精确文本替换与关系完整性校验插件，所有解析与改写均在本地完成并输出可审计的哈希证据。

![dsh-docx-redline 工具卡片](docs/assets/dsh-docx-redline-tool-card-2026-12-13.png)

## 简介

`dsh-docx-redline` 围绕合同与公文 `.docx` 归档包提供 6 个确定性本地工具：按 ZIP 部件级 SHA-256 哈希与 13 项文档结构计数完成入库巡检，通过拆包/回封比对验证往返零漂移，基于 LCS 算法生成纯文本段落红线差异，对单个精确匹配的 `w:t` 文本节点执行 fail-closed 替换并落盘到独立输出目录，统计现有修订标记（`w:ins` / `w:del`）及作者分布，以及检查 `document.xml` 与 `document.xml.rels` 的关系引用完整性。当前处于公开合成样例 `alpha` 阶段（2026-11-01 起恢复活跃维护）。

## 快速上手

1. 在 DSH 工作区安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-docx-redline
```

2. 运行内置快速开始脚本验证本地构建与样例流程：

```bash
pnpm build && node samples/quickstart/run.mjs
```

3. 装完后第一句试试：`用 doc_inspect 检查 ./contract-v1.docx，再和 ./contract-v2.docx 做一次 redline_diff 段落红线对比`。随后可按需调用 `doc_roundtrip`、`doc_replace_text`、`doc_change_summary` 或 `doc_relationship_check`。

![dsh-docx-redline 快速上手示例](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **部件级巡检与内容寻址去重**：`doc_inspect` 对 `.docx` 内每个 ZIP 部件计算 SHA-256 哈希并统计 13 项结构指标，按整包 SHA-256 自动去重存档至本地 `originals/`。
- **往返一致性验证**：`doc_roundtrip` 复制归档并分别解包比对各部件哈希，直接返回 `zero_diff` 与 `parts_compared` 证据。
- **段落级 LCS 文本红线对比**：`redline_diff` 对两份文档的段落纯文本执行最长公共子序列（LCS）对比，输出新增、删除与变更段落清单。
- **Fail-Closed 单节点精确替换**：`doc_replace_text` 仅在目标字符串恰好命中单个 `w:t` 文本节点时执行替换并做 WML 结构校验，结果写入 `outputs/` 而不覆盖原件；遇到 0 处、多处或跨节点（cross-run）匹配时立即中止。
- **修订摘要与关系完整性检查**：`doc_change_summary` 汇总现有 `w:ins` / `w:del` 修订数量与作者分布；`doc_relationship_check` 核验 `r:id`、`r:embed`、`r:link` 引用是否全部在 `document.xml.rels` 中有效定义。

## 工作原理

![dsh-docx-redline 工作流程图](docs/assets/dsh-docx-redline-flow-v5-light.svg)

插件通过 `fflate` 在内存中解包 `.docx` ZIP 归档（受条目数、单条目大小、总解压体积与压缩比四重上限保护），再用 `fast-xml-parser` 与 `zod` 校验 OOXML 部件。所有输入路径先经 `realpath` 解析并限定在 `DSH_DOCX_INPUT_ROOTS` 允许目录内；只读分析工具（R0）不修改磁盘，写入类工具（R1）严格将原件、往返副本与替换产物隔离存放在 `DSH_DOCX_HOME` 下的 `originals/`、`roundtrip/` 与 `outputs/` 子目录中。

## 命令、工具与界面

插件向 DSH 注册 6 个工具，无额外 Web UI 或斜杠命令：

| 工具名 | 风险级别 | 作用 |
| --- | --- | --- |
| `doc_inspect` | R1（本地写入） | 入库并计算每个部件的 SHA-256 与 13 项结构计数，按 SHA-256 去重 |
| `doc_roundtrip` | R1（本地写入） | 复制归档并拆包比对部件哈希，返回 `zero_diff` 与 `parts_compared` |
| `redline_diff` | R0（只读） | 基于 LCS 计算两份文档的段落纯文本差异 |
| `doc_replace_text` | R1（本地写入） | 对单个精确 `w:t` 节点执行替换并做 WML 校验，输出至 `outputs/` |
| `doc_change_summary` | R0（只读） | 统计 `w:ins` / `w:del` 修订数量及作者信息 |
| `doc_relationship_check` | R0（只读） | 校验 `r:id` / `r:embed` / `r:link` 与 `document.xml.rels` 的引用完整性 |

完整参数说明、返回结构与错误码见 [docs/configuration.md](docs/configuration.md)。

## 配置

本插件不暴露 Schemastery 配置项，所有运行期路径均通过环境变量控制：

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `DSH_DOCX_HOME` | `$DSH_HOME/storages/dsh-docx-redline` | 本地存储根目录，包含 `originals/`、`roundtrip/`、`outputs/` |
| `DSH_DOCX_INPUT_ROOTS` | 当前工作目录（cwd） | 允许读取的输入根目录列表，读取前执行 `realpath` 边界校验 |

详细配置与 ZIP 安全阈值见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯本地零网络**：所有操作均在本地进程内执行，不发起外部网络请求，也不上传文档内容。
- **路径边界与防炸弹阈值**：输入文件必须位于 `DSH_DOCX_INPUT_ROOTS` 的 `realpath` 范围内；ZIP 解压强制限制最多 1000 个条目、单条目不超过 4 MB、总解压体积不超过 32 MB，且超过 1 MB 的条目压缩比不得高于 100。
- **当前能力边界**：`redline_diff` 仅输出纯文本 LCS 差异，不向 `.docx` 写入 OOXML 修订标记；`doc_replace_text` 遇到跨 `w:t` 节点、0 处或多处匹配时直接报错而非模糊替换；`doc_change_summary` 仅做统计，不执行接受或拒绝修订。

## 兼容性

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,946**（2026-10-31 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-docx-redline)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

运行期依赖为 `fast-xml-parser`、`fflate` 与 `zod`。

## 扩展与进阶

- **与合同审阅流程串联**：先用 `doc_inspect` 固化原件指纹，再结合 `doc_relationship_check` 排查损坏的图片或超链接引用，最后用 `doc_replace_text` 生成受控单点替换副本。
- **多目录隔离**：在多项目工作区中通过 `DSH_DOCX_INPUT_ROOTS` 精确授权合同目录，并将 `DSH_DOCX_HOME` 指向项目专属审计存储目录。

## FAQ

**为什么 `doc_replace_text` 提示跨节点（cross-run）匹配失败？**
Word 常因字体、拼写检查或修订历史把同一词组拆散到多个 `w:t` 节点中。为避免破坏原有排版与 XML 结构，插件采用 fail-closed 策略拒绝跨节点替换，建议在 Word 中合并格式或缩小替换片段后重试。

**`redline_diff` 会生成带修订批注的新 `.docx` 文件吗？**
不会。`redline_diff` 属于只读工具（R0），仅输出基于 LCS 的段落纯文本差异清单，不修改原文件也不写入 `w:ins` / `w:del` 节点。

**`doc_inspect` 重复导入同一文件会占用双倍空间吗？**
不会。入库时按整包 SHA-256 去重，相同内容的文档只会保留一份原件记录。

## 生态与互操作

`dsh-docx-redline` 是 PerryLink DSH 插件家族中的文档审校与结构校验组件，可与 `dsh-contract-suite`、`dsh-legal-clause`、`dsh-deliverables` 等插件配合使用。完整插件清单见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证发布。

<!-- automd:footer -->
<!-- /automd:footer -->
