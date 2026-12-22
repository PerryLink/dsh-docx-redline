# dsh-docx-redline 配置、环境变量与工具参考

本文档汇总 `dsh-docx-redline` 的 Cordis 挂载、环境变量、六个 `doc_*` / `redline_*` 工具与 ZIP 安全上限。

## 1. Cordis 挂载配置

`dsh-docx-redline` 无 Schemastery 配置键，`cordis.patch.yml` 仅挂载插件本体：

```yaml
- insert:
    - id: dsh-docx-redline
      name: 'dsh-docx-redline'
```

## 2. 环境变量

| 变量 | 默认值 | 说明 |
|---|---|---|
| `DSH_DOCX_HOME` | `$DSH_HOME/storages/dsh-docx-redline` | 存储根目录，包含 `originals/`、`roundtrip/` 与 `outputs/`；未设 `DSH_HOME` 时回退至宿主 cwd 下的 `storages/dsh-docx-redline` |
| `DSH_DOCX_INPUT_ROOTS` | 宿主进程 cwd | 允许读取的输入根目录（多路径以系统路径分隔符分隔，经 `realpath` 严格校验） |
| `DSH_HOME` | 宿主进程 cwd | 用于推导默认 `DSH_DOCX_HOME`（若显式设置 `DSH_DOCX_HOME` 则忽略） |

## 3. 工具列表与风险分级

| 工具名 | 风险等级 | 用途 |
|---|---|---|
| `doc_inspect` | R1 本地写 | 读取 `.docx` ZIP/XML，留存原件并返回逐部件 SHA-256 与 13 项结构计数（按 SHA-256 去重） |
| `doc_roundtrip` | R1 本地写 | 复制归档包并解包比对双方逐部件哈希，返回 `zero_diff` 报告 |
| `redline_diff` | R0 只读 | 对两份已检查文档做段落级 LCS 文本 diff（不写 OOXML 或 Word 修订痕迹） |
| `doc_replace_text` | R1 本地写 | 仅在唯一精确匹配时替换单个 `w:t` 文本运行，写出新文件至 `outputs/` 并校验 WML |
| `doc_change_summary` | R0 只读 | 统计 `w:ins` / `w:del` 修订数与作者分布（只统计，不接受或拒绝） |
| `doc_relationship_check` | R0 只读 | 校验 `document.xml` 中的关系引用是否在 `document.xml.rels` 声明且目标存在 |

## 4. ZIP 安全上限

条目 ≤ 1000、单条目解压后 ≤ 4 MB、解压总量 ≤ 32 MB、单条目（>1 MB）压缩比 ≤ 100。
