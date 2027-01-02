# dsh-docx-redline

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Inspeção estrutural OOXML (`.docx`) offline, comparação redline por parágrafo, substituição exata de texto em um único run e verificação de integridade de relacionamentos para DeepSeek Harness (DSH), com evidência local auditável por hash.

![dsh-docx-redline tool card](docs/assets/dsh-docx-redline-tool-card-2026-12-13.png)

## Visão geral

`dsh-docx-redline` fornece 6 ferramentas locais determinísticas para arquivos de contratos e documentos `.docx`: hash SHA-256 por parte e 13 contagens estruturais na ingestão, verificação round-trip de descompactação/recompactação por hash, diff de parágrafos em texto puro via LCS, substituição fail-closed de um único run `w:t` em diretório de saída isolado, resumo de alterações controladas (`w:ins` / `w:del`) e autores, e auditoria de integridade de relacionamentos `document.xml.rels`. O plugin está atualmente em `alpha` (amostras sintéticas públicas; manutenção ativa retomada em 2026-11-01).

## Início rápido

1. Instale o plugin no seu workspace DSH:

```bash
dsh plugin --profile <name> add dsh-docx-redline
```

2. Compile e execute a amostra de início rápido incluída:

```bash
pnpm build && node samples/quickstart/run.mjs
```

3. Chame `doc_inspect` para registrar um arquivo `.docx` e execute `doc_roundtrip`, `redline_diff`, `doc_replace_text`, `doc_change_summary` ou `doc_relationship_check` conforme necessário.

![dsh-docx-redline quickstart example](docs/assets/quickstart.png)

## Recursos principais

- **Inspeção por parte e deduplicação SHA-256**: `doc_inspect` calcula o SHA-256 de cada parte do ZIP, registra 13 contagens estruturais OOXML e deduplica cópias armazenadas em `originals/`.
- **Verificação round-trip zero-diff**: `doc_roundtrip` copia o arquivo, descompacta ambas as cópias e compara hashes por parte retornando `zero_diff` e `parts_compared`.
- **Diff redline por parágrafo com LCS**: `redline_diff` calcula diferenças pela Maior Subsequência Comum (LCS) sobre o texto extraído por parágrafo entre dois documentos.
- **Substituição fail-closed em run único**: `doc_replace_text` substitui texto apenas quando um único run `w:t` corresponde exatamente, valida a estrutura WML e grava em `outputs/` sem alterar originais; falha de modo seguro em 0, >1 ou correspondências distribuídas entre runs.
- **Resumo de alterações e auditoria de relacionamentos**: `doc_change_summary` conta nós `w:ins`/`w:del` e autores; `doc_relationship_check` verifica cada referência `r:id`, `r:embed` e `r:link` contra `document.xml.rels`.

## Como funciona

![dsh-docx-redline workflow diagram](docs/assets/dsh-docx-redline-flow-v5-light.svg)

Os arquivos são descompactados em memória via `fflate` sob limites rígidos contra ZIP bombs e analisados/validados com `fast-xml-parser` e `zod`. Todos os caminhos de entrada são resolvidos via `realpath` e confinados a `DSH_DOCX_INPUT_ROOTS`. Ferramentas somente leitura (R0) nunca gravam em disco, enquanto ferramentas de escrita local (R1) separam originais, cópias round-trip e saídas substituídas sob `DSH_DOCX_HOME` (`originals/`, `roundtrip/`, `outputs/`).

## Comandos, ferramentas e interface

Este plugin registra 6 ferramentas DSH e não adiciona Web UI personalizada nem comandos barra:

| Ferramenta | Nível de risco | Finalidade |
| --- | --- | --- |
| `doc_inspect` | R1 (escrita local) | Ingere o arquivo, calcula SHA-256 por parte e 13 contagens estruturais, deduplica por SHA-256 |
| `doc_roundtrip` | R1 (escrita local) | Copia e descompacta ambos os arquivos, retornando `zero_diff` e `parts_compared` |
| `redline_diff` | R0 (somente leitura) | Calcula diff LCS por parágrafo em texto puro entre dois documentos |
| `doc_replace_text` | R1 (escrita local) | Substituição fail-closed de um único run `w:t` exato com validação WML em `outputs/` |
| `doc_change_summary` | R0 (somente leitura) | Conta alterações controladas `w:ins` / `w:del` e autores |
| `doc_relationship_check` | R0 (somente leitura) | Verifica referências `r:id` / `r:embed` / `r:link` contra `document.xml.rels` |

Veja [docs/configuration.md](docs/configuration.md) para esquemas completos de ferramentas, campos de saída e códigos de erro.

## Configuração

Nenhuma chave de configuração Schemastery é exposta; os caminhos de runtime são controlados por variáveis de ambiente:

| Variável de ambiente | Padrão | Descrição |
| --- | --- | --- |
| `DSH_DOCX_HOME` | `$DSH_HOME/storages/dsh-docx-redline` | Raiz de armazenamento contendo `originals/`, `roundtrip/` e `outputs/` |
| `DSH_DOCX_INPUT_ROOTS` | Diretório de trabalho atual (`cwd`) | Diretórios raiz de entrada permitidos, aplicados via `realpath` |

Veja [docs/configuration.md](docs/configuration.md) para todas as configurações de ambiente e limites de segurança ZIP.

## Limites de segurança, permissões e limitações conhecidas

- **Somente offline**: Realiza zero chamadas de rede e mantém todo o conteúdo documental local.
- **Limites de segurança de caminho e ZIP**: Impõe confinamento por `realpath` em `DSH_DOCX_INPUT_ROOTS`, máx. 1.000 entradas ZIP, máx. 4 MB por entrada, máx. 32 MB totais descompactados e razão máxima de compressão 100 para entradas >1 MB.
- **Limites de escopo conhecidos**: `redline_diff` produz apenas diffs LCS em texto puro e não grava alterações controladas OOXML; `doc_replace_text` recusa 0, múltiplas ou correspondências entre runs; `doc_change_summary` apenas reporta estatísticas sem aceitar ou rejeitar revisões.

## Compatibilidade

<!-- automd:compat -->
Node >=24.9.0 <25 | DSH >=0.4.0-rc.1 <0.5.0-0 | License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,946** (2026-10-31 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-docx-redline); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

Dependências de runtime: `fast-xml-parser`, `fflate`, `zod`.

## Extensões e uso avançado

- **Pipeline de auditoria de contratos**: Combine `doc_inspect` (impressão digital de linha de base), `doc_relationship_check` (auditoria de mídia/links quebrados) e `doc_replace_text` (patch controlado de run único em `outputs/`).
- **Isolamento multiprojeto**: Aponte `DSH_DOCX_INPUT_ROOTS` para diretórios de contratos aprovados e defina um `DSH_DOCX_HOME` dedicado por workspace de auditoria.

## Perguntas frequentes

**Por que `doc_replace_text` falhou com erro de cruzamento de runs (`cross-run`)?**
O Word frequentemente divide trechos entre vários runs `w:t` por formatação ou histórico de revisões. Para preservar a integridade da formatação OOXML, a ferramenta falha de forma segura em vez de adivinhar entre runs; normalize o run ou reduza o texto de busca.

**O `redline_diff` gera um arquivo `.docx` com controle de alterações?**
Não. `redline_diff` é somente leitura (R0) e retorna diffs estruturados LCS de parágrafos em texto puro sem gravar marcação `w:ins` / `w:del`.

**Executar `doc_inspect` novamente no mesmo arquivo duplica o armazenamento?**
Não. Originais ingeridos são deduplicados pelo SHA-256 do arquivo.

## Ecossistema e interoperabilidade

`dsh-docx-redline` faz parte da família de plugins DSH da PerryLink e combina perfeitamente com `dsh-contract-suite`, `dsh-legal-clause` e `dsh-deliverables`. Explore o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

Distribuído sob a licença [Apache-2.0](LICENSE).

<!-- automd:footer -->
