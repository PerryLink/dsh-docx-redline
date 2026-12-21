<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/dsh-docx-redline-tool-card-2026-12-13.png" width="100%" alt="Tarjeta real del resultado de dsh-docx-redline: la llamada doc_inspect expandida en la interfaz web de DeepSeek Harness, con sus argumentos de entrada y la salida real">

<sub>Captura real (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): representación de la interfaz web del resultado de <code>doc_inspect</code> — la ruta absoluta de <code>samples/quickstart/input/contract-v1.docx</code> como entrada y el resumen real de la estructura del paquete como salida (<code>(3760 B): p=11 tbl=1 hdr=1 ftr=1 fields=1</code>); en el mismo turno también se hizo una segunda llamada real a <code>doc_inspect</code> (contract-v2.docx, 3904 B, 12 párrafos), <code>doc_change_summary</code> (3 revisiones: 2 inserciones / 1 eliminación) y <code>redline_diff</code> (diferencia de párrafos +2 / -1). La sesión es un fixture construido a partir de la salida real de la herramienta y cargado por el host, no un mockup.</sub>

# dsh-docx-redline

Versión actual `0.2.13`.

**Inspecciona la estructura de un DOCX, verifica un roundtrip idéntico parte por parte y compara dos versiones párrafo a párrafo — todo local, sin red.**

Un plugin de inspección de estructura DOCX y diff de texto para DeepSeek Harness: lee paquetes OOXML `.docx` locales, devuelve SHA-256 por parte y 13 recuentos de estructura, y añade verificación de roundtrip, resumen de revisiones, comprobación de relaciones y reemplazo de texto en una sola ejecución cuando hace falta.

Última verificación: DeepSeek Harness `dsh-v0.3.0-rc.4` (2026-12-18).

[Instalar](#instalación-en-tres-pasos) · [Configuración](#configuración) · [FAQ](#faq) · [简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-%3E%3D0.2.1--rc.3%20%3C0.4.0%20%7C%7C%20%3E%3D0.2.3--0%20%3C0.3.0--0-4B67B4?style=flat-square&labelColor=2B3245)](#compatibilidad)
[![npm](https://img.shields.io/npm/v/dsh-docx-redline?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-docx-redline)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-docx-redline/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-docx-redline/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0%20%3C25-339933?style=flat-square&labelColor=2B3245)](#compatibilidad)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-docx-redline?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-docx-redline/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-docx-redline?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-docx-redline)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-docx-redline?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-docx-redline?ref=badge)
[![DSH Market](https://img.shields.io/badge/DSH_Market-listed-4B67B4?style=flat-square&labelColor=2B3245)](https://dsh.market/)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-docx-redline)

```sh
dsh plugin --profile <profile> add dsh-docx-redline
```

</div>

<sub>Plugin de la comunidad, no afiliado a DeepSeek. Repositorio canónico: <https://github.com/PerryLink/dsh-docx-redline>; los repositorios con el mismo nombre en otras cuentas no están afiliados. Apache-2.0; Gitee es un espejo.</sub>

> **Estado: alpha / sintético público / parcial / no contabilizado / no GA; activo de nuevo desde 2026-11-01.** Sin evidencia de clientes, datos de clientes ni promesa de producción.

## Qué es

`dsh-docx-redline` lee un `.docx` local (un paquete ZIP OOXML) y devuelve SHA-256 por parte más 13 recuentos de estructura. Cuando hace falta, copia el paquete para una verificación de roundtrip idéntica parte por parte, hace un diff de texto a nivel de párrafo entre dos documentos inspeccionados, cuenta revisiones `w:ins` / `w:del`, comprueba la integridad de las relaciones del paquete y reemplaza un run `w:t` bajo una **única coincidencia exacta**. Las seis herramientas llevan namespace `doc_` / `redline_`; no hay red, ni llamada a modelo, ni subida de datos, y el archivo original nunca se modifica.

- **Adecuado para**: comparar el cuerpo de dos versiones de un contrato o documento oficial; confirmar que un `.docx` recibido está estructuralmente completo (párrafos, tablas, encabezados/pies, comentarios, campos, marcadores); reemplazar un texto dentro de un límite controlado conservando el original.
- **No adecuado para**: producir control de cambios o aceptar/rechazar revisiones (este paquete no escribe tracked changes); PDF escaneados o imágenes; documentos cifrados; `.doc` (binario 97-2003).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/dsh-docx-redline-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/dsh-docx-redline-flow-v5-light.svg" width="100%" alt="dsh-docx-redline estructura: un DOCX local pasa la puerta de rutas y los límites ZIP; doc_inspect devuelve SHA-256 por parte y 13 recuentos; doc_roundtrip compara las mismas partes y llega a zero_diff">
</picture>

## Instalación en tres pasos

1. **Instala** (elige un canal):

   ```sh
   # canal npm (recomendado, versiones publicadas)
   dsh plugin --profile <profile> add dsh-docx-redline
   # canal git (último main; lib/ no se versiona, ejecuta antes pnpm install && pnpm build)
   dsh plugin --profile <profile> add github:PerryLink/dsh-docx-redline
   # canal tarball: pnpm pack en este repo y luego
   dsh plugin --profile <profile> add ./dsh-docx-redline-<version>.tgz
   ```

   El paquete npm incluye `lib/` ya construido; el canal git es una instantánea del código con `lib/` en gitignore: construye antes de instalar.

2. **Configuración mínima**: los valores por defecto funcionan — `cordis.patch.yml` inserta una sola fila (`id: dsh-docx-redline`) y no hay claves de configuración Schemastery; solo hay variables de entorno (ver Configuración).

   ```yaml
   - insert:
       - id: dsh-docx-redline
         name: 'dsh-docx-redline'
   ```

3. **Verifica que se monta**:

   ```sh
   dsh --profile <profile> --dump-config | grep dsh-docx-redline
   pnpm build && node samples/quickstart/run.mjs
   ```

   ```
   $ node samples/quickstart/run.mjs
   doc_inspect            DOC-1 parts=9 p=11 tbl=1 hdr=1 ftr=1 comments=1 fields=1 bookmarks=1 warnings=0
   doc_relationship_check relationships=6 referenced=3 external=1 issues=0
   doc_roundtrip          DOC-1 zero_diff=true parts_compared=9
   redline_diff           DOC-1 → DOC-2 added=2 removed=1 hunks=3
   ok: quickstart finished (6 tool calls, roundtrip byte-identical per part)
   ```

   `node samples/quickstart/run.mjs` ejecuta el contrato sintético incluido por inspect → relationship_check → roundtrip → change_summary → diff y compara con el resultado de referencia `samples/quickstart/expected/result.json`.

**Desinstalar**: `dsh plugin --profile <profile> remove dsh-docx-redline` (o borra la fila del patch del profile).

<details>
<summary>Instalar desde el marketplace de DSH Desktop</summary>

Todos los plugins de PerryLink se pueden explorar en el marketplace integrado de DSH Desktop: **Marketplace → Fuentes → Añadir fuente → pega** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ selecciona**. La instalación sigue pasando por la verificación de identidad npm del marketplace y tu confirmación.

</details>

## Capacidades clave

- **Inspección de estructura** — `doc_inspect` lee un `.docx` ZIP/XML local, guarda el original y devuelve SHA-256 por parte más 13 recuentos: párrafos, tablas, filas/celdas de tabla, encabezados/pies, notas al pie, comentarios, campos, marcadores, párrafos numerados, secciones y estilos. El mismo archivo se deduplica por SHA-256, así que una inspección repetida devuelve `existing: true`.
- **Roundtrip parte por parte** — `doc_roundtrip` copia el paquete, descomprime entrada y salida por separado y compara el hash de cada parte; devuelve `zero_diff`, `parts_compared`, partes faltantes/sobrantes y discrepancias de hash. Nunca compara un archivo consigo mismo.
- **Diff a nivel de párrafo** — `redline_diff` hace una comparación LCS de párrafos entre dos documentos inspeccionados y devuelve los recuentos de añadidos/eliminados y hunks ordenados; solo lectura, sin escritura OOXML y sin tracked changes de Word.
- **Resumen de revisiones** — `doc_change_summary` cuenta `w:ins` / `w:del` y la distribución por autor; solo cuenta, nunca acepta ni rechaza revisiones.
- **Integridad de relaciones** — `doc_relationship_check` verifica que cada `r:id` / `r:embed` / `r:link` de `document.xml` esté declarado en `document.xml.rels` y que existan las partes internas de destino; los destinos externos se cuentan aparte. Solo informa, nunca repara.
- **Reemplazo limitado** — `doc_replace_text` reemplaza exactamente un run `w:t` de `word/document.xml` y escribe un archivo nuevo en `outputs/`; cero o varias coincidencias y texto repartido entre runs fallan de forma segura, y el WML generado se valida antes de escribir.
- **Solo local** — el código no contiene llamadas HTTP / DNS / WebSocket; sin red, sin modelo, sin subida, y los originales nunca se modifican.

### Superficie de herramientas

Los nombres de herramientas son la API estable (se mantienen en inglés para coincidir con la salida del runtime); las descripciones están localizadas.

| Herramienta | Propósito | Riesgo |
|---|---|---|
| `doc_inspect` | Leer un `.docx` ZIP/XML local, guardar el original y devolver SHA-256 por parte más recuentos de estructura (párrafos, tablas, filas/celdas, encabezados/pies, notas al pie, comentarios, campos, marcadores, párrafos numerados, secciones, estilos) | R1 escritura local (guarda el original) |
| `doc_roundtrip` | Copiar el paquete, descomprimir ambos lados y comparar el hash de cada parte; devolver un informe idéntico parte por parte (`zero_diff` / `parts_compared` / faltantes / sobrantes / hash distinto) | R1 escritura local |
| `redline_diff` | Diff de párrafos a nivel de texto (LCS) entre dos documentos inspeccionados: párrafos añadidos/eliminados y hunks ordenados; sin escritura OOXML | R0 solo lectura |
| `doc_replace_text` | Reemplazar un run `w:t` exacto en `word/document.xml` y escribir un archivo nuevo en `outputs/`; fallar de forma segura si el texto no es único o abarca varios runs | R1 escritura local |
| `doc_change_summary` | Contar revisiones `w:ins` / `w:del` y autores; sin aceptar/rechazar | R0 solo lectura |
| `doc_relationship_check` | Comprobar que `r:id` / `r:embed` / `r:link` están declarados en `document.xml.rels` y que existen las partes internas; solo informa, sin reparar | R0 solo lectura |

### Entradas y salidas

**Entradas**:

- Un `.docx` local (paquete ZIP OOXML; guardado por Word / WPS).
- Las raíces de entrada se controlan con `DSH_DOCX_INPUT_ROOTS` (varias entradas separadas por el delimitador de rutas de la plataforma; por defecto el cwd del proceso host). Las rutas se resuelven con `realpath` y deben quedar dentro de una raíz configurada.
- Límites de seguridad ZIP: ≤1000 entradas, ≤4 MB por entrada tras descomprimir, ≤32 MB sin comprimir en total, ratio de compresión ≤100 (para entradas de más de 1 MB); por tanto, un archivo debe quedar claramente por debajo de 32 MB descomprimido.
- Muestras incluidas: `samples/quickstart/input/contract-v1.docx` y `contract-v2.docx` (unos 4 KB cada una; contrato sintético con partes y montos ficticios, sin documento de cliente).

**Salidas**:

- Recuentos de estructura y SHA-256 por parte, informe de roundtrip, resumen de revisiones, diff por párrafos y un `.docx` nuevo para los reemplazos.
- Se escriben bajo `$DSH_HOME/storages/dsh-docx-redline` (o `DSH_DOCX_HOME`): `originals/` (copias del original nombradas por sha256), `roundtrip/` (copias del roundtrip) y `outputs/` (artefactos de reemplazo).
- El archivo original nunca se modifica.

### Ejemplos

Pega este prompt al asistente (traducción al español del prompt de demostración incluido en `package.json`):

```text
Revisa la estructura del contrato de ejemplo incluido, compáralo con la versión final y dime qué párrafos cambiaron y cuántas revisiones hay.
```

También puedes ejecutarlo tú mismo (mockup ilustrativo (salida real renderizada); la captura viene de este comando):

```sh
pnpm build && node samples/quickstart/run.mjs
```

![mockup ilustrativo (salida real renderizada) del quickstart de dsh-docx-redline](https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/quickstart.png)

*Comando real `node samples/quickstart/run.mjs` sobre los dos DOCX sintéticos incluidos: 6 llamadas a herramientas. La imagen es un render 1:1 de `samples/quickstart/expected/console.txt`; no se reescribió nada.*

![mockup ilustrativo (salida real renderizada) del quickstart de dsh-docx-redline](https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/dsh-docx-redline-demo.gif)

*La versión animada de la misma ejecución.*

Ejemplo con fixture: entrada [`fixtures/public/python-docx/blk-containing-table.docx`](https://github.com/PerryLink/dsh-docx-redline/blob/main/fixtures/public/python-docx/blk-containing-table.docx) (muestra pública MIT); comando `pnpm test`.

Aceptación: `node scripts/acceptance.mjs` genera `ACCEPTANCE.csv` (6 filas; las filas SKU son `counted=false`, la fila de la muestra incluida `PS1-QS01` es `counted=true`):

```csv
req_id,metric,threshold,actual,script,evidence_sha256,pass,source,counted
SKU-01-A01,无改动往返通过率（20 合成）,100%,1,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
SKU-01-A02,结构覆盖（6 类）,6/6,6,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
SKU-01-A03,畸形拒绝率（5 份）,100%,1,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
SKU-01-A04,修订统计（w:ins/w:del）,2/1,2/1,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
SKU-01-A05,OOXML 关系完整性,0 issues,0,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
PS1-QS01,quickstart 样例与金标一致,1/1,1,scripts/acceptance.mjs,1271d470260bec05ea4e2bf2916fb07305e9e4b540ebf65af17a9c9924dcda30,true,synthetic/quickstart,true
```

*El conjunto sintético contiene 20 DOCX válidos (párrafos, tablas, encabezados/pies, notas al pie, comentarios, campos, marcadores, numeración, secciones, estilos) y 5 paquetes malformados; la evidencia de cliente es de 0 pares. Ver [`EVIDENCE.md`](EVIDENCE.md) y [`APPROVAL-AND-EVIDENCE.md`](APPROVAL-AND-EVIDENCE.md).*

## Configuración

Este plugin no tiene claves de configuración Schemastery: `cordis.patch.yml` inserta una sola fila y los valores por defecto funcionan. Los ajustes son variables de entorno:

| Clave | Valor por defecto | Significado |
|---|---|---|
| `DSH_DOCX_HOME` | `$DSH_HOME/storages/dsh-docx-redline` | Raíz de almacenamiento: aquí viven `originals/`, `roundtrip/` y `outputs/`; si `$DSH_HOME` no está definido, cae en `storages/dsh-docx-redline` bajo el cwd del proceso host |
| `DSH_DOCX_INPUT_ROOTS` | cwd del proceso host | Raíces de entrada permitidas, varias separadas por `path.delimiter` (Windows `;`, POSIX `:`); se validan con realpath |
| `DSH_HOME` | cwd del proceso host | Solo se usa para derivar el `DSH_DOCX_HOME` por defecto; se ignora si `DSH_DOCX_HOME` está definido explícitamente |

<details>
<summary>Superficie de montaje y valores por defecto</summary>

`cordis.patch.yml` (completo):

```yaml
- insert:
    - id: dsh-docx-redline
      name: 'dsh-docx-redline'
```

- El plugin declara `inject = ['tools', 'storageDomain']`: ambos servicios deben estar presentes o el plugin no se monta; un `storageDomain` ausente nunca degrada en silencio.
- Las herramientas se registran en `ctx.tools`; `doc_inspect` escribe el original, `doc_roundtrip` escribe una copia y `doc_replace_text` escribe en `outputs/`; las otras tres son de solo lectura.
- `doc_id` lo crea `doc_inspect` y se guarda en la tabla `documents` del dominio `docx` de la sesión; una sesión nueva o una inspección omitida dejan ese registro inexistente.

</details>

## FAQ

<details>
<summary>No se instala o no se monta. ¿Qué hago?</summary>

Comprueba que `node --version` sea ≥24.9 y <25 y que `dsh --version` esté dentro de `>=0.2.1-rc.3 <0.4.0 || >=0.2.3-0 <0.3.0-0`; después ejecuta `dsh plugin --profile <profile> add dsh-docx-redline`. El host debe aportar `tools` y `storageDomain` (dependencia dura); si falta uno, el plugin no se monta. La tabla completa de errores está en [`TROUBLESHOOTING.md`](TROUBLESHOOTING.md).

</details>

<details>
<summary>¿Puede dañar mi documento?</summary>

No se escribe el original. `doc_inspect` solo copia el original en `originals/`, `doc_roundtrip` solo escribe una copia en `roundtrip/` y `doc_replace_text` solo escribe un archivo nuevo en `outputs/`. El reemplazo exige que el texto objetivo sea **único** en `word/document.xml`; cero o varias coincidencias y texto repartido entre runs fallan de forma segura, y el WML generado se valida antes de escribir.

</details>

<details>
<summary>¿Admite .doc, PDF, documentos cifrados o escaneos?</summary>

No. Solo se admite `.docx` estándar (paquete ZIP OOXML, guardado por Word/WPS); `.doc` (binario 97-2003), PDF, documentos cifrados y escaneos de solo imagen quedan fuera. Quita la contraseña primero o guarda otros formatos como `.docx`.

</details>

<details>
<summary>El resultado no cuadra o avisa de encabezados/pies ausentes. ¿Por qué?</summary>

Mira primero `warnings`: la ausencia de encabezado/pie, campos, marcadores, numeración o comentarios se informa por separado. El diff es de **texto a nivel de párrafo**, no revisiones a nivel de carácter; el texto eliminado (`w:delText`) no forma parte del cuerpo actual. `doc_relationship_check` solo informa `E_DOC_REL_UNRESOLVED` / `E_DOC_REL_MISSING_PART` y no repara — abrir y volver a guardar en Word suele corregir las relaciones.

</details>

<details>
<summary>¿Dónde se guardan mis datos? ¿Se sube algo?</summary>

Solo en `$DSH_HOME/storages/dsh-docx-redline` (o `DSH_DOCX_HOME`): copias del original, copias del roundtrip y `outputs/*.docx`. El código no hace llamadas de red; no se sube nada ni se llama a un modelo. El repositorio solo contiene fixtures públicas/sintéticas, sin datos de clientes.

</details>

## Límites de seguridad

- **Alcance de lectura**: solo los `.docx` que pasas explícitamente dentro de `DSH_DOCX_INPUT_ROOTS` (cwd por defecto); las rutas se resuelven con `realpath` y se comprueban, y una salida devuelve `E_DOC_PATH_NOT_ALLOWED`.
- **Alcance de escritura**: solo la raíz de almacenamiento de `dsh-docx-redline` (`originals/`, `roundtrip/`, `outputs/`); los originales nunca se modifican.
- **Sin red**: no hay llamadas HTTP / DNS / WebSocket en el código; sin sistemas externos y sin subida.
- **Protección contra ZIP bombs**: cada lectura pasa por `safeUnzip()` con límites previos a la descompresión (>1000 entradas, >4 MB por entrada, >32 MB sin comprimir, ratio >100 → `E_DOC_ZIP_LIMIT`), y los tamaños reales se revisan tras inflar.
- **Reemplazo fail-closed**: `doc_replace_text` acepta solo una coincidencia exacta; el reemplazo en forma de función mantiene `$&`, `$1` y similares como literales; el WML generado se valida con `XMLValidator` / `XMLParser` y se rechaza antes de escribir si no es válido.
- **Prueba de roundtrip**: `doc_roundtrip` descomprime entrada y salida y compara el hash de cada parte en vez de comparar un paquete consigo mismo.
- **Hashes de evidencia**: el SHA-256 del original, el SHA-256 por parte y el `evidence_sha256` del registro son reproducibles.
- **Niveles de riesgo**: las herramientas que escriben son R1 (escritura local); las de solo lectura son R0; ver la tabla de herramientas en Capacidades clave.
- **Comprobación de relaciones de solo lectura**: `doc_relationship_check` devuelve issues y nunca modifica el paquete.

## Permisos y datos

```text
lectura: solo los .docx que indicas dentro de las raíces de entrada; sin recorrer otros directorios
escritura: $DSH_HOME/storages/dsh-docx-redline (originales, copias de roundtrip, outputs/*.docx); original intacto
red: no
sistemas externos: ninguno
```

- Se ejecuta localmente; sin red, sin llamada a modelo, sin subida.
- Solo fixtures públicas/sintéticas; sin datos ni evidencia de clientes.
- Alpha / parcial; no contabilizado, sin GA ni promesa de producción.
- Mantenimiento activo: trabajo reanudado el 2026-11-01; nuevas funciones y endurecimiento llegan en versiones alpha.

## Limitaciones conocidas

- **Solo validación pública/sintética.** Alpha / parcial / no contabilizado / no GA; la evidencia de cliente es de 0 pares reales de DOCX de doble versión y 0 DOCX malformados, y E2 doc-core no se entrega. No establece precisión con clientes, fidelidad Word/LibreOffice, precisión de posición de revisiones ni preparación GA.
- **Nivel de texto, no de carácter.** `redline_diff` compara párrafos como texto, no revisiones carácter a carácter; el texto eliminado (`w:delText`) no forma parte del cuerpo actual.
- **Sin tracked changes.** No genera control de cambios de Word ni acepta/rechaza revisiones; `doc_change_summary` solo cuenta `w:ins` / `w:del`.
- **Superficie de reemplazo estrecha.** `doc_replace_text` trabaja con un único run `w:t` exacto; texto no único, cero coincidencias y texto repartido entre runs fallan; los comentarios y campos fuera del texto coincidente quedan intactos.
- **La comprobación de relaciones no repara.** `doc_relationship_check` solo informa referencias no declaradas y destinos ausentes; reparar requiere volver a guardar en Word o editar el paquete.
- **Límites de formato.** Sin `.doc` (binario 97-2003), PDF, documentos cifrados, escaneos ni imágenes; quita antes la contraseña de los archivos cifrados.
- **Límites ZIP.** ≤1000 entradas, ≤4 MB por entrada tras descomprimir, ≤32 MB sin comprimir, ratio ≤100 (para entradas de más de 1 MB); los documentos enormes deben dividirse antes.
- **Límite de raíz de entrada.** Las herramientas solo leen archivos bajo `DSH_DOCX_INPUT_ROOTS` (cwd por defecto); una ruta fuera de la raíz se rechaza.
- **Sin UI ni mitad cliente.** Plugin puro de host, sin interfaz de navegador, vista previa ni panel de comentarios; todos los resultados se devuelven por la salida de las herramientas.

## Compatibilidad

| Superficie | Estado |
|---|---|
| Harness | `dsh >=0.2.1-rc.3 <0.4.0 \|\| >=0.2.3-0 <0.3.0-0` |
| Node | `>=24.9.0 <25` |
| Plataformas | Donde corra DSH; solo archivos locales |
| Datos | Sin red, sin llamada a modelo, sin subida |

## Ecosistema y calidad

- [Espejo Gitee](https://gitee.com/perrylink/dsh-docx-redline) (espejo sincronizado; GitHub es canónico)
- [Página dshfind](https://dshfind.com/plugins/PerryLink/dsh-docx-redline) (instalaciones y ranking)
- [DSH Market](https://dsh.market/) (publicado)
- **Canal de la tienda 1024**: ejecuta `npm i -g dsh1024` y luego `dsh1024 plugin --profile <profile> add dsh-docx-redline` (cuenta para el ranking de [deepseek1024.com](https://deepseek1024.com))
- Documentación: [`TROUBLESHOOTING.md`](TROUBLESHOOTING.md) · [`PRIVACY.md`](PRIVACY.md) · [`SECURITY.md`](SECURITY.md) · [`ACCEPTANCE.csv`](ACCEPTANCE.csv) · [`EVIDENCE.md`](EVIDENCE.md) · [`APPROVAL-AND-EVIDENCE.md`](APPROVAL-AND-EVIDENCE.md)
- Índices de familia: [índice de dominio](https://perrylink.github.io/dsh-plugins/) · [familia de checkers](https://perrylink.github.io/zh/checkers/) · [familia principal](https://github.com/PerryLink/dsh-kit)
- Paquetes hermanos: [dsh-ifc-qto](https://github.com/PerryLink/dsh-ifc-qto) · [dsh-legal-clause](https://github.com/PerryLink/dsh-legal-clause) · [dsh-contract-suite](https://github.com/PerryLink/dsh-contract-suite)

Verificadores relacionados (cada uno es un paquete independiente con su propio rule pack y versión; instala solo los que necesites):

| Paquete | Por qué es relevante |
|---|---|
| [`dsh-gongwen-word-check`](https://github.com/PerryLink/dsh-gongwen-word-check) | Elementos de formato de documentos oficiales. |
| [`dsh-archive-check`](https://github.com/PerryLink/dsh-archive-check) | Registro de archivo y plazos de conservación. |
| [`dsh-paper-doc-adapter`](https://github.com/PerryLink/dsh-paper-doc-adapter) | Consistencia estructural de exámenes parseados. |

## Desarrollo

```sh
pnpm install --frozen-lockfile
pnpm build && pnpm lint && pnpm typecheck && pnpm test
pnpm run gate:sku01
node scripts/acceptance.mjs
pnpm run pack:check
node samples/quickstart/run.mjs
```

`pnpm test` construye con `tsc` y luego ejecuta `node --test test/*.test.mjs` (docx / public-docx / change-summary / relationships / security / plugin-smoke). `pnpm run gate:sku01` y `scripts/acceptance.mjs` producen/comprueban las filas de aceptación.

| Ruta | Contenido |
|---|---|
| `src/core/docx.ts` | Tipos, códigos de error y constantes de límites ZIP |
| `src/adapters/docx-zip.ts` | Lectura OOXML ZIP, parseo de estructura, hashes por parte, reemplazo, resumen de revisiones, comprobación de relaciones |
| `src/plugin/index.ts` | Entrada host: lee variables de entorno, abre el dominio `docx`, registra las seis herramientas |
| `src/plugin/storage.ts` | Dominio de almacenamiento `docx` (tabla `documents`) y guardado del original |
| `src/plugin/tools.ts` | Definiciones de las seis herramientas |
| `test/` | Casos de `node --test` |
| `fixtures/public/python-docx/` | 8 muestras DOCX públicas con licencia MIT (con LICENSE / SOURCE) |
| `samples/quickstart/` | Contrato sintético v1/v2, script de ejecución y salida de referencia |
| `scripts/` | lint, aceptación, gate, comprobación de pack, generación de muestras e imágenes |
| `docs/assets/` | WebP del hero, SVG de estructura y capturas reales |

El hero del README es ahora una **captura real de la tarjeta de resultado de la herramienta**, `docs/assets/dsh-docx-redline-tool-card-2026-12-13.png`: la salida real de la herramienta sobre la muestra incluida en `samples/quickstart` se convirtió con `make-session.mjs` en una sesión fixture v4 validada por el host, la renderizó la interfaz web de DSH v0.3.0-rc.1 en un `DSH_HOME` aislado y se capturó con Playwright (2026-12-13; tubería de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). Los banners hero antiguos generados, el diagrama de flujo y las imágenes de demostración permanecen en `docs/assets/` para enlaces externos.

El hero y el diagrama de estructura los genera [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) (Python + Pillow para el hero WebP, SVG escrito a mano para el diagrama) y se pueden volver a ejecutar; `quickstart.png` es un render 1:1 de `samples/quickstart/expected/console.txt`.

Topics: `deepseek-harness`, `dsh`, `dsh-plugin`, `docx`, `redline`, `docx-inspect`, `perrylink`, `ooxml`, `document`

## Familia y agradecimientos

Este proyecto es miembro de la familia de plugins de DeepSeek Harness mantenida por [PerryLink](https://github.com/PerryLink) (todos Apache-2.0). Si este plugin te ayuda, **dale una estrella**: no desbloquea nada, pero hace que la siguiente persona lo encuentre más fácilmente.

- [@PerryLink](https://github.com/PerryLink) — creador y mantenedor: lectura de estructura OOXML, roundtrip con hash por parte, diff por párrafos, reemplazo limitado de `w:t`, resumen de revisiones, comprobación de relaciones del paquete y documentación en cinco idiomas.

<details>
<summary>Desplegar todos los plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## Licencia

[LICENSE](LICENSE) (Apache License 2.0) © 2026 PerryLink; ver también `NOTICE` y `THIRD-PARTY-NOTICES`.

<p align="center"><sub>Apache-2.0 · plugin de la comunidad, no afiliado a DeepSeek.</sub></p>
