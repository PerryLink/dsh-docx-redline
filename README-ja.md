# dsh-docx-redline

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness（DSH）向けオフライン OOXML（`.docx`）構造検査・段落レッドライン比較・単一ラン厳密テキスト置換・リレーション整合性検証プラグインです。

![dsh-docx-redline ツールカード](docs/assets/dsh-docx-redline-tool-card-2026-12-13.png)

## 概要

`dsh-docx-redline` は `.docx` 契約書・公文書向けに 6 つの決定的ローカルツールを提供します：ZIP パーツ単位の SHA-256 と 13 種の構造カウント、ラウンドトリップ無差分検証、LCS 段落テキスト比較、単一 `w:t` ランの fail-closed 置換、変更履歴（`w:ins`/`w:del`）と作成者集計、および `document.xml.rels` の参照整合性チェックです。

## クイックスタート

1. プラグインをインストールします：

```bash
dsh plugin --profile <name> add dsh-docx-redline
```

2. ビルドして同梱サンプルを実行します：

```bash
pnpm build && node samples/quickstart/run.mjs
```

3. 最初のプロンプト例：`./contract-v1.docx を doc_inspect で検査し、./contract-v2.docx と redline_diff で比較してください`。

![dsh-docx-redline クイックスタート例](docs/assets/quickstart.png)

## 主な機能

- **パーツ単位検査と重複排除**：`doc_inspect` が全 ZIP パーツの SHA-256 と 13 項目の構造数を記録し、`originals/` で重複排除します。
- **ラウンドトリップ検証**：`doc_roundtrip` がコピーと展開比較を行い `zero_diff` と `parts_compared` を返します。
- **LCS 段落レッドライン比較**：`redline_diff` が 2 文書間の段落テキスト差分を計算します。
- **Fail-Closed 単一ラン置換**：`doc_replace_text` は単一の `w:t` ランに厳密一致する場合のみ置換し `outputs/` へ保存します。
- **変更履歴サマリーと参照監査**：`doc_change_summary` と `doc_relationship_check` を提供します。

## 動作の仕組み

![dsh-docx-redline ワークフロー図](docs/assets/dsh-docx-redline-flow-v5-light.svg)

`fflate` で ZIP ボム上限付きメモリ展開を行い、`fast-xml-parser` と `zod` で検証します。入力は `DSH_DOCX_INPUT_ROOTS` 内に `realpath` 制限され、出力は `DSH_DOCX_HOME` 配下に隔離されます。

## コマンド・ツール・UI

6 つのツールを登録します（Web UI・スラッシュコマンドなし）：

| ツール名 | リスクレベル | 用途 |
| --- | --- | --- |
| `doc_inspect` | R1（ローカル書き込み） | パーツ SHA-256 と 13 構造数を算出し重複排除保存 |
| `doc_roundtrip` | R1（ローカル書き込み） | コピー・展開比較で `zero_diff` を検証 |
| `redline_diff` | R0（読み取り専用） | LCS による段落プレーンテキスト差分 |
| `doc_replace_text` | R1（ローカル書き込み） | 単一 `w:t` ラン厳密置換を `outputs/` に保存 |
| `doc_change_summary` | R0（読み取り専用） | `w:ins` / `w:del` 変更履歴と作成者を集計 |
| `doc_relationship_check` | R0（読み取り専用） | `document.xml.rels` の参照整合性を検証 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

Schemastery 設定キーはなく、環境変数で制御します：

| 環境変数 | 既定値 | 説明 |
| --- | --- | --- |
| `DSH_DOCX_HOME` | `$DSH_HOME/storages/dsh-docx-redline` | `originals/`・`roundtrip/`・`outputs/` を格納するルート |
| `DSH_DOCX_INPUT_ROOTS` | カレントディレクトリ（`cwd`） | `realpath` 検証付きの許可入力ルート一覧 |

詳細は [docs/configuration.md](docs/configuration.md)。

## セキュリティ境界・権限・既知の制限

- **完全オフライン**：外部通信なし。
- **ZIP 上限**：最大 1,000 エントリ、1 エントリ最大 4 MB、総展開最大 32 MB、1 MB 超の圧縮比上限 100。
- **既知の制限**：`redline_diff` はプレーンテキスト差分のみで OOXML 変更履歴は書き込みません。`doc_replace_text` は 0 件・複数件・クロスラン一致で安全に失敗します。

## 互換性

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

ランタイム依存：`fast-xml-parser`、`fflate`、`zod`。

## 拡張と応用

- **契約監査パイプライン**：`doc_inspect` → `doc_relationship_check` → `doc_replace_text` の順で連携します。
- **マルチプロジェクト分離**：案件ごとに `DSH_DOCX_INPUT_ROOTS` と `DSH_DOCX_HOME` を切り替えます。

## FAQ

**`doc_replace_text` がクロスランエラーになる理由は？**
Word の書式や履歴により語句が複数 `w:t` ランに分割されるため、レイアウト破壊を防ぐべく fail-closed で拒否します。

**`redline_diff` は変更履歴付きの `.docx` を出力しますか？**
いいえ。読み取り専用ツールであり、LCS 段落テキスト差分のみを返します。

**同じファイルに `doc_inspect` を再実行すると重複保存されますか？**
いいえ。アーカイブ全体の SHA-256 で重複排除されます。

## エコシステムと相互運用

`dsh-contract-suite`、`dsh-legal-clause`、`dsh-deliverables` と連携可能です。一覧は [docs/family.md](docs/family.md)。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで提供されます。

<!-- automd:footer -->
<!-- /automd:footer -->
