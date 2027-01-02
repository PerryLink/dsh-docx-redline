# dsh-docx-redline

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Офлайн-плагин структурной проверки OOXML (`.docx`), построчного сравнения абзацев, точной замены текста в одном `run` и аудита связей для DeepSeek Harness (DSH).

![Карточка dsh-docx-redline](docs/assets/dsh-docx-redline-tool-card-2026-12-13.png)

## Обзор

`dsh-docx-redline` предоставляет 6 детерминированных локальных инструментов для архивов `.docx`: SHA-256 каждой части ZIP и 13 структурных счётчиков, проверку целостности round-trip, сравнение абзацев LCS, fail-closed замену одного узла `w:t`, сводку исправлений (`w:ins`/`w:del`) и проверку связей `document.xml.rels`.

## Быстрый старт

1. Установите плагин:

```bash
dsh plugin --profile <name> add dsh-docx-redline
```

2. Соберите и запустите встроенный пример:

```bash
pnpm build && node samples/quickstart/run.mjs
```

3. Пример первого запроса: `Проверь ./contract-v1.docx через doc_inspect и сравни с ./contract-v2.docx с помощью redline_diff`.

![Пример быстрого старта dsh-docx-redline](docs/assets/quickstart.png)

## Основные возможности

- **Проверка по частям и дедупликация SHA-256**: `doc_inspect` хэширует все части ZIP, собирает 13 метрик и дедуплицирует копии в `originals/`.
- **Проверка round-trip**: `doc_roundtrip` сравнивает хэши частей и возвращает `zero_diff` и `parts_compared`.
- **Сравнение абзацев LCS**: `redline_diff` вычисляет добавления, удаления и изменения между двумя версиями.
- **Fail-Closed замена одного узла**: `doc_replace_text` заменяет только точное совпадение в одном `w:t` и сохраняет результат в `outputs/`.
- **Сводка правок и проверка связей**: `doc_change_summary` и `doc_relationship_check`.

## Как это работает

![Схема работы dsh-docx-redline](docs/assets/dsh-docx-redline-flow-v5-light.svg)

Распаковка выполняется в памяти через `fflate` с защитой от ZIP-бомб, а проверка — через `fast-xml-parser` и `zod`. Входные пути ограничены `DSH_DOCX_INPUT_ROOTS` через `realpath`, выходные данные изолированы в `DSH_DOCX_HOME`.

## Команды, инструменты и интерфейс

Регистрирует 6 инструментов DSH без Web UI и slash-команд:

| Инструмент | Уровень риска | Назначение |
| --- | --- | --- |
| `doc_inspect` | R1 (локальная запись) | SHA-256 по частям, 13 метрик и дедупликация |
| `doc_roundtrip` | R1 (локальная запись) | Проверка идентичности round-trip (`zero_diff`) |
| `redline_diff` | R0 (только чтение) | Сравнение текста абзацев по LCS |
| `doc_replace_text` | R1 (локальная запись) | Точная замена одного `w:t` с сохранением в `outputs/` |
| `doc_change_summary` | R0 (только чтение) | Подсчёт правок `w:ins`/`w:del` и авторов |
| `doc_relationship_check` | R0 (только чтение) | Проверка ссылок в `document.xml.rels` |

Подробности в [docs/configuration.md](docs/configuration.md).

## Конфигурация

Ключи Schemastery не используются; пути задаются переменными среды:

| Переменная среды | По умолчанию | Описание |
| --- | --- | --- |
| `DSH_DOCX_HOME` | `$DSH_HOME/storages/dsh-docx-redline` | Корневой каталог хранения (`originals/`, `roundtrip/`, `outputs/`) |
| `DSH_DOCX_INPUT_ROOTS` | Текущий рабочий каталог (`cwd`) | Разрешённые каталоги ввода с проверкой `realpath` |

См. [docs/configuration.md](docs/configuration.md).

## Границы безопасности, права и известные ограничения

- **Только офлайн**: Без сетевых запросов.
- **Лимиты ZIP**: Макс. 1 000 записей, 4 МБ на запись, 32 МБ всего, коэффициент сжатия ≤ 100 для записей > 1 МБ.
- **Ограничения**: `redline_diff` выводит только текстовый LCS-diff без записи тегов OOXML; `doc_replace_text` отклоняет 0, множественные и меж-узловые совпадения.

## Совместимость

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

Runtime-зависимости: `fast-xml-parser`, `fflate`, `zod`.

## Расширения и продвинутое использование

- **Аудит договоров**: Сочетайте `doc_inspect`, `doc_relationship_check` и `doc_replace_text`.
- **Изоляция проектов**: Задайте отдельные `DSH_DOCX_INPUT_ROOTS` и `DSH_DOCX_HOME`.

## FAQ

**Почему `doc_replace_text` возвращает ошибку cross-run?**
Word часто разбивает фразу на несколько узлов `w:t`; инструмент безопасно отклоняет такую замену, чтобы не повредить разметку.

**Создаёт ли `redline_diff` новый `.docx` с правками?**
Нет, инструмент работает только на чтение и возвращает текстовый diff.

**Дублирует ли повторный `doc_inspect` файлы на диске?**
Нет, оригиналы дедуплицируются по SHA-256.

## Экосистема и совместимость

Совместим с `dsh-contract-suite`, `dsh-legal-clause` и `dsh-deliverables`. Каталог: [docs/family.md](docs/family.md).

## Разработка и лицензия

```bash
pnpm install
pnpm run check
```

Лицензия [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
