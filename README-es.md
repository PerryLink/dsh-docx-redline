# dsh-docx-redline

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Inspección estructural OOXML (`.docx`) sin conexión, comparación redline por párrafos, reemplazo exacto de texto en un solo `run` y verificación de integridad de relaciones para DeepSeek Harness (DSH), con evidencia local auditable por hash.

![dsh-docx-redline tool card](docs/assets/dsh-docx-redline-tool-card-2026-12-13.png)

## Descripción general

`dsh-docx-redline` ofrece 6 herramientas locales deterministas para archivos de contratos y documentos `.docx`: hash SHA-256 por parte y 13 conteos estructurales al ingerir, verificación de ida y vuelta (desempaquetar/reempaquetar) por hash, comparación de párrafos en texto plano basada en LCS, reemplazo cerrado ante fallos de un único `w:t` run en un directorio de salida aislado, resumen de cambios registrados (`w:ins` / `w:del`) y autores, y comprobación de integridad de relaciones `document.xml.rels`. El complemento está actualmente en estado `alpha` (muestras sintéticas públicas; mantenimiento activo reanudado el 2026-11-01).

## Inicio rápido

1. Instala el complemento en tu espacio de trabajo DSH:

```bash
dsh plugin --profile <name> add dsh-docx-redline
```

2. Compila y ejecuta el ejemplo de inicio rápido incluido:

```bash
pnpm build && node samples/quickstart/run.mjs
```

3. Llama a `doc_inspect` para registrar un archivo `.docx`, y luego ejecuta `doc_roundtrip`, `redline_diff`, `doc_replace_text`, `doc_change_summary` o `doc_relationship_check` según necesites.

![dsh-docx-redline quickstart example](docs/assets/quickstart.png)

## Capacidades principales

- **Inspección por parte y deduplicación SHA-256**: `doc_inspect` calcula el hash SHA-256 de cada parte del ZIP, registra 13 conteos estructurales OOXML y deduplica copias almacenadas bajo `originals/`.
- **Verificación de ida y vuelta sin diferencias**: `doc_roundtrip` copia un archivo, desempaqueta ambas copias y compara hashes por parte para informar `zero_diff` y `parts_compared`.
- **Comparación redline de párrafos con LCS**: `redline_diff` calcula diferencias por subsecuencia común más larga (LCS) sobre el texto extraído por párrafo entre dos documentos.
- **Reemplazo cerrado ante fallos en un único run**: `doc_replace_text` reemplaza texto solo cuando coincide un único `w:t` run exacto, valida la estructura WML y escribe en `outputs/` sin modificar originales; falla cerrado ante 0 coincidencias, >1 coincidencias o coincidencias entre múltiples runs.
- **Resumen de cambios y auditoría de relaciones**: `doc_change_summary` cuenta nodos `w:ins`/`w:del` y autores; `doc_relationship_check` verifica cada referencia `r:id`, `r:embed` y `r:link` contra `document.xml.rels`.

## Cómo funciona

![dsh-docx-redline workflow diagram](docs/assets/dsh-docx-redline-flow-v5-light.svg)

Los archivos se desempaquetan en memoria con `fflate` bajo límites estrictos contra bombas ZIP y se analizan/validan con `fast-xml-parser` y `zod`. Todas las rutas de entrada se resuelven con `realpath` y se confinan a `DSH_DOCX_INPUT_ROOTS`. Las herramientas de solo lectura (R0) nunca escriben en disco, mientras que las de escritura local (R1) separan originales, copias de ida y vuelta y salidas modificadas bajo `DSH_DOCX_HOME` (`originals/`, `roundtrip/`, `outputs/`).

## Comandos, herramientas e interfaz

Este complemento registra 6 herramientas DSH y no añade una interfaz Web personalizada ni comandos barra:

| Herramienta | Nivel de riesgo | Propósito |
| --- | --- | --- |
| `doc_inspect` | R1 (escritura local) | Ingiere el archivo, calcula SHA-256 por parte y 13 conteos estructurales, deduplica por SHA-256 |
| `doc_roundtrip` | R1 (escritura local) | Copia y desempaqueta ambos archivos devolviendo `zero_diff` y `parts_compared` |
| `redline_diff` | R0 (solo lectura) | Calcula diferencias LCS por párrafo en texto plano entre dos documentos |
| `doc_replace_text` | R1 (escritura local) | Reemplazo cerrado ante fallos de un único `w:t` run exacto con validación WML hacia `outputs/` |
| `doc_change_summary` | R0 (solo lectura) | Cuenta cambios registrados `w:ins` / `w:del` y autores |
| `doc_relationship_check` | R0 (solo lectura) | Verifica referencias `r:id` / `r:embed` / `r:link` contra `document.xml.rels` |

Consulta [docs/configuration.md](docs/configuration.md) para ver los esquemas completos de herramientas, campos de salida y códigos de error.

## Configuración

No se exponen claves de configuración Schemastery; las rutas en tiempo de ejecución se controlan mediante variables de entorno:

| Variable de entorno | Predeterminado | Descripción |
| --- | --- | --- |
| `DSH_DOCX_HOME` | `$DSH_HOME/storages/dsh-docx-redline` | Raíz de almacenamiento con `originals/`, `roundtrip/` y `outputs/` |
| `DSH_DOCX_INPUT_ROOTS` | Directorio de trabajo actual (`cwd`) | Directorios raíz de entrada permitidos, aplicados mediante `realpath` |

Consulta [docs/configuration.md](docs/configuration.md) para ver todos los ajustes de entorno y límites de seguridad ZIP.

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo sin conexión**: Realiza cero llamadas de red y mantiene todo el contenido documental en local.
- **Límites de seguridad de ruta y ZIP**: Exige confinamiento por `realpath` en `DSH_DOCX_INPUT_ROOTS`, máximo 1,000 entradas ZIP, máximo 4 MB por entrada, máximo 32 MB totales descomprimidos y ratio de compresión máximo de 100 para entradas >1 MB.
- **Límites de alcance conocidos**: `redline_diff` genera solo diferencias LCS en texto plano y no escribe control de cambios OOXML; `doc_replace_text` rechaza 0, múltiples o coincidencias entre runs; `doc_change_summary` solo informa estadísticas y no acepta ni rechaza revisiones.

## Compatibilidad

<!-- automd:compat -->
Node >=24.9.0 <25 | DSH >=0.4.0-rc.1 <0.5.0-0 | License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,946** (2026-10-31 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-docx-redline); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

Dependencias de ejecución: `fast-xml-parser`, `fflate`, `zod`.

## Extensiones y uso avanzado

- **Canalización de auditoría de contratos**: Combina `doc_inspect` (huella base), `doc_relationship_check` (auditoría de medios/enlaces rotos) y `doc_replace_text` (parche controlado de un solo run en `outputs/`).
- **Aislamiento multiproyecto**: Apunta `DSH_DOCX_INPUT_ROOTS` a directorios de contratos aprobados y define un `DSH_DOCX_HOME` dedicado por espacio de auditoría.

## Preguntas frecuentes

**¿Por qué falló `doc_replace_text` con un error de cruce de runs (`cross-run`)?**
Word suele dividir frases entre múltiples runs `w:t` debido al formato o historial de revisiones. Para preservar la integridad del formato OOXML, la herramienta falla de forma segura en lugar de adivinar entre runs; normaliza el run o acota la cadena de búsqueda.

**¿`redline_diff` genera un archivo `.docx` con control de cambios?**
No. `redline_diff` es de solo lectura (R0) y devuelve diferencias estructuradas LCS de texto por párrafo sin escribir marcas `w:ins` / `w:del`.

**¿Volver a ejecutar `doc_inspect` sobre el mismo archivo duplica el almacenamiento?**
No. Los originales ingeridos se deduplican por el SHA-256 del archivo.

## Ecosistema e interoperabilidad

`dsh-docx-redline` forma parte de la familia de complementos DSH de PerryLink y se compone limpiamente con `dsh-contract-suite`, `dsh-legal-clause` y `dsh-deliverables`. Explora el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

Publicado bajo la licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
