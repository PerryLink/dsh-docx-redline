# dsh-docx-redline

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin hors ligne d'inspection structurelle OOXML (`.docx`), de comparaison de paragraphes, de remplacement exact sur un seul `run` et de vérification d'intégrité des relations pour DeepSeek Harness (DSH).

![Carte dsh-docx-redline](docs/assets/dsh-docx-redline-tool-card-2026-12-13.png)

## Vue d'ensemble

`dsh-docx-redline` fournit 6 outils locaux déterministes pour les archives `.docx` : empreintes SHA-256 par partie ZIP et 13 compteurs structurels, vérification aller-retour sans dérive, comparaison de paragraphes LCS, remplacement fail-closed d'un seul nœud `w:t`, résumé des révisions (`w:ins`/`w:del`) et audit `document.xml.rels`.

## Démarrage rapide

1. Installer le plugin :

```bash
dsh plugin --profile <name> add dsh-docx-redline
```

2. Compiler et exécuter l'exemple inclus :

```bash
pnpm build && node samples/quickstart/run.mjs
```

3. Premier prompt : `Inspecte ./contract-v1.docx avec doc_inspect puis compare avec ./contract-v2.docx via redline_diff`.

![Exemple rapide dsh-docx-redline](docs/assets/quickstart.png)

## Capacités principales

- **Inspection par partie et déduplication SHA-256** : `doc_inspect` calcule le SHA-256 de chaque partie ZIP et 13 métriques structurelles, puis déduplique dans `originals/`.
- **Vérification aller-retour** : `doc_roundtrip` compare les empreintes par partie et retourne `zero_diff` et `parts_compared`.
- **Diff de paragraphes LCS** : `redline_diff` calcule les ajouts, suppressions et modifications entre deux versions.
- **Remplacement fail-closed** : `doc_replace_text` ne remplace qu'une correspondance exacte sur un seul `w:t` et écrit dans `outputs/`.
- **Résumé des révisions et audit de relations** : `doc_change_summary` et `doc_relationship_check`.

## Fonctionnement

![Flux dsh-docx-redline](docs/assets/dsh-docx-redline-flow-v5-light.svg)

Décompression en mémoire via `fflate` sous limites anti-bombe ZIP et validation avec `fast-xml-parser` et `zod`. Les entrées sont confinées à `DSH_DOCX_INPUT_ROOTS` via `realpath` et les écritures isolées sous `DSH_DOCX_HOME`.

## Commandes, outils et interface

Enregistre 6 outils DSH sans UI web ni commande slash :

| Outil | Niveau de risque | Rôle |
| --- | --- | --- |
| `doc_inspect` | R1 (écriture locale) | Calcule SHA-256 par partie, 13 compteurs et déduplique |
| `doc_roundtrip` | R1 (écriture locale) | Vérifie la cohérence aller-retour (`zero_diff`) |
| `redline_diff` | R0 (lecture seule) | Calcule le diff texte LCS par paragraphe |
| `doc_replace_text` | R1 (écriture locale) | Remplacement exact sur un seul `w:t` vers `outputs/` |
| `doc_change_summary` | R0 (lecture seule) | Compte les révisions `w:ins`/`w:del` et auteurs |
| `doc_relationship_check` | R0 (lecture seule) | Vérifie les références dans `document.xml.rels` |

Voir [docs/configuration.md](docs/configuration.md).

## Configuration

Aucune clé Schemastery ; chemins contrôlés par variables d'environnement :

| Variable d'environnement | Défaut | Description |
| --- | --- | --- |
| `DSH_DOCX_HOME` | `$DSH_HOME/storages/dsh-docx-redline` | Racine de stockage (`originals/`, `roundtrip/`, `outputs/`) |
| `DSH_DOCX_INPUT_ROOTS` | Répertoire courant (`cwd`) | Racines d'entrée autorisées, vérifiées via `realpath` |

Détails dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne uniquement** : Aucun appel réseau externe.
- **Limites ZIP** : Max 1 000 entrées, 4 Mo/entrée, 32 Mo décompressés au total, ratio ≤ 100 pour les entrées > 1 Mo.
- **Périmètre connu** : `redline_diff` renvoie un diff texte brut sans écrire de balises OOXML ; `doc_replace_text` refuse 0, plusieurs ou une correspondance multi-runs.

## Compatibilité

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

Dépendances d'exécution : `fast-xml-parser`, `fflate`, `zod`.

## Extensions et usage avancé

- **Audit contractuel** : Enchaînez `doc_inspect`, `doc_relationship_check` et `doc_replace_text`.
- **Isolation multi-projets** : Définissez `DSH_DOCX_INPUT_ROOTS` et `DSH_DOCX_HOME` par projet.

## FAQ

**Pourquoi `doc_replace_text` échoue-t-il sur une correspondance multi-runs ?**
Word fragmente souvent le texte en plusieurs `w:t` ; l'outil échoue de manière sûre pour préserver la mise en forme.

**`redline_diff` crée-t-il un `.docx` annoté ?**
Non, il est en lecture seule et renvoie un diff texte LCS.

**Ré-exécuter `doc_inspect` duplique-t-il le stockage ?**
Non, les originaux sont dédupliqués par SHA-256.

## Écosystème et interopérabilité

Compatible avec `dsh-contract-suite`, `dsh-legal-clause` et `dsh-deliverables`. Catalogue : [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run check
```

Publié sous licence [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
