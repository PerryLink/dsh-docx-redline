# dsh-docx-redline

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Offline-Plugin für OOXML-Strukturprüfung (`.docx`), Absatz-Redline-Diffs, exakte Einzel-Run-Textersetzung und Beziehungs-Integritätsprüfung in DeepSeek Harness (DSH).

![dsh-docx-redline Tool-Karte](docs/assets/dsh-docx-redline-tool-card-2026-12-13.png)

## Überblick

`dsh-docx-redline` bietet 6 deterministische lokale Tools für `.docx`-Archive: SHA-256 je ZIP-Teil plus 13 Strukturzählungen, Round-Trip-Prüfung ohne Drift, LCS-Absatzvergleich, Fail-Closed-Ersetzung eines einzelnen `w:t`-Runs, Änderungszusammenfassung (`w:ins`/`w:del`) sowie `document.xml.rels`-Prüfung.

## Schnellstart

1. Plugin installieren:

```bash
dsh plugin --profile <name> add dsh-docx-redline
```

2. Bauen und Beispiel ausführen:

```bash
pnpm build && node samples/quickstart/run.mjs
```

3. Erster Prompt: `Prüfe ./contract-v1.docx mit doc_inspect und vergleiche per redline_diff mit ./contract-v2.docx`.

![dsh-docx-redline Schnellstart-Beispiel](docs/assets/quickstart.png)

## Kernfunktionen

- **Teile-Prüfung & Deduplizierung**: `doc_inspect` hasht jeden ZIP-Teil mit SHA-256, erfasst 13 Strukturmetriken und dedupliziert unter `originals/`.
- **Round-Trip-Prüfung**: `doc_roundtrip` vergleicht entpackte Teile-Hashes und meldet `zero_diff`.
- **LCS-Absatz-Diff**: `redline_diff` vergleicht Absatztexte zweier Versionen.
- **Fail-Closed-Ersetzung**: `doc_replace_text` ersetzt nur bei exaktem Treffer in genau einem `w:t`-Run und schreibt nach `outputs/`.
- **Änderungs- & Beziehungs-Audit**: `doc_change_summary` und `doc_relationship_check`.

## Funktionsweise

![dsh-docx-redline Ablaufdiagramm](docs/assets/dsh-docx-redline-flow-v5-light.svg)

Entpackt Archive mit `fflate` im Speicher unter strengen ZIP-Bomben-Grenzen und validiert mit `fast-xml-parser` und `zod`. Eingaben werden per `realpath` auf `DSH_DOCX_INPUT_ROOTS` begrenzt, Ausgaben unter `DSH_DOCX_HOME` isoliert.

## Befehle, Tools und UI

Registriert 6 DSH-Tools ohne eigene Web-UI oder Slash-Befehle:

| Tool | Risikostufe | Zweck |
| --- | --- | --- |
| `doc_inspect` | R1 (lokales Schreiben) | SHA-256 je Teil, 13 Strukturzählungen und Deduplizierung |
| `doc_roundtrip` | R1 (lokales Schreiben) | Kopie & Entpack-Vergleich (`zero_diff`) |
| `redline_diff` | R0 (schreibgeschützt) | LCS-Absatz-Klartextvergleich |
| `doc_replace_text` | R1 (lokales Schreiben) | Exakte Einzel-`w:t`-Ersetzung nach `outputs/` |
| `doc_change_summary` | R0 (schreibgeschützt) | Zählt `w:ins`/`w:del`-Änderungen und Autoren |
| `doc_relationship_check` | R0 (schreibgeschützt) | Prüft `document.xml.rels`-Referenzen |

Details siehe [docs/configuration.md](docs/configuration.md).

## Konfiguration

Keine Schemastery-Schlüssel; Steuerung über Umgebungsvariablen:

| Umgebungsvariable | Standard | Beschreibung |
| --- | --- | --- |
| `DSH_DOCX_HOME` | `$DSH_HOME/storages/dsh-docx-redline` | Speicher-Stammverzeichnis (`originals/`, `roundtrip/`, `outputs/`) |
| `DSH_DOCX_INPUT_ROOTS` | Aktuelles Arbeitsverzeichnis (`cwd`) | Erlaubte Eingabeverzeichnisse mit `realpath`-Prüfung |

Siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Rein offline**: Keine Netzwerkaufrufe.
- **ZIP-Grenzen**: Max. 1.000 Einträge, 4 MB je Eintrag, 32 MB gesamt entpackt, Kompressionsrate ≤ 100 bei Einträgen > 1 MB.
- **Bekannter Umfang**: `redline_diff` gibt nur Klartext-LCS-Diffs aus; `doc_replace_text` lehnt 0, mehrere oder Run-übergreifende Treffer ab.

## Kompatibilität

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

Laufzeitabhängigkeiten: `fast-xml-parser`, `fflate`, `zod`.

## Erweiterungen und fortgeschrittene Nutzung

- **Vertragsprüfung**: `doc_inspect`, `doc_relationship_check` und `doc_replace_text` kombinieren.
- **Mandantentrennung**: `DSH_DOCX_INPUT_ROOTS` und `DSH_DOCX_HOME` pro Projekt setzen.

## FAQ

**Warum schlägt `doc_replace_text` bei Cross-Run-Treffern fehl?**
Word teilt Begriffe oft auf mehrere `w:t`-Runs auf; das Tool bricht sicher ab, um das Layout nicht zu beschädigen.

**Erzeugt `redline_diff` eine geänderte `.docx`-Datei?**
Nein, es ist schreibgeschützt und liefert nur Klartext-Diffs.

**Verdoppelt mehrfaches `doc_inspect` den Speicherbedarf?**
Nein, Dateien werden per SHA-256 dedupliziert.

## Ökosystem und Interoperabilität

Kombinierbar mit `dsh-contract-suite`, `dsh-legal-clause` und `dsh-deliverables`. Katalog: [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```bash
pnpm install
pnpm run check
```

Veröffentlicht unter [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
