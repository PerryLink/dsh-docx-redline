/**
 * WP-12: Lossless OOXML Tracked-Changes & Comment-Anchor Patcher (`dsh-docx-redline`).
 *
 * Strictly enforces all 5 Word / WPS / LibreOffice cross-suite invariants:
 *  1. Always emits `xml:space="preserve"` on `<w:t>` and `<w:delText>`.
 *  2. Clones original `<w:rPr>` verbatim (preserving East Asian fonts such as 仿宋_GB2312 / 小标宋).
 *  3. Allocates globally unique `w:id` values above any existing `w:id` in the XML + UTC `w:date`.
 *  4. Idempotently injects `<w:trackChanges/>` into `word/settings.xml`.
 *  5. Applies half-open `[start, end)` string patches strictly in reverse offset order,
 *     guaranteeing 0-byte diff on all untouched XML parts.
 */

/**
 * Escape XML text content safely.
 * @param {string} s
 * @returns {string}
 */
export function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/**
 * Scan an OOXML string for existing `w:id="..."` values and return the next safe integer ID.
 * @param {string} xml
 * @returns {number}
 */
export function nextUniqueWId(xml) {
  let maxId = 0
  const re = /\bw:id="(\d+)"/g
  let m
  while ((m = re.exec(xml)) !== null) {
    const n = Number.parseInt(m[1], 10)
    if (Number.isFinite(n) && n > maxId) maxId = n
  }
  return maxId + 1
}

/**
 * Ensure `word/settings.xml` contains `<w:trackChanges/>` without disturbing unrelated nodes.
 * @param {string} settingsXml
 * @returns {string}
 */
export function ensureTrackChangesSetting(settingsXml) {
  if (/<w:trackChanges\b/.test(settingsXml)) return settingsXml
  const idx = settingsXml.lastIndexOf('</w:settings>')
  if (idx === -1) {
    throw new Error('Invalid word/settings.xml: missing </w:settings>')
  }
  return `${settingsXml.slice(0, idx)}<w:trackChanges/>${settingsXml.slice(idx)}`
}

/**
 * Build a tracked replacement (`<w:del>` + `<w:ins>`) preserving original `<w:rPr>` and `xml:space="preserve"`.
 *
 * @param {{ delText: string, insText: string, rPrXml?: string, author: string, utcDate?: string, startId: number }} opts
 * @returns {{ xml: string, nextId: number }}
 */
export function buildTrackedReplacement(opts) {
  const author = escapeXml(opts.author || 'Reviewer')
  const date = escapeXml(opts.utcDate ?? new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'))
  const rPr = opts.rPrXml ?? ''
  let id = opts.startId
  const parts = []

  if (opts.delText && opts.delText.length > 0) {
    parts.push(
      `<w:del w:id="${id}" w:author="${author}" w:date="${date}"><w:r>${rPr}<w:delText xml:space="preserve">${escapeXml(opts.delText)}</w:delText></w:r></w:del>`,
    )
    id += 1
  }
  if (opts.insText && opts.insText.length > 0) {
    parts.push(
      `<w:ins w:id="${id}" w:author="${author}" w:date="${date}"><w:r>${rPr}<w:t xml:space="preserve">${escapeXml(opts.insText)}</w:t></w:r></w:ins>`,
    )
    id += 1
  }
  return { xml: parts.join(''), nextId: id }
}

/**
 * Wrap an inner run XML fragment in a valid 3-part OOXML comment anchor.
 *
 * @param {{ commentId: number, innerXml: string }} opts
 * @returns {string}
 */
export function wrapCommentAnchor({ commentId, innerXml }) {
  return (
    `<w:commentRangeStart w:id="${commentId}"/>` +
    innerXml +
    `<w:commentRangeEnd w:id="${commentId}"/>` +
    `<w:r><w:commentReference w:id="${commentId}"/></w:r>`
  )
}

/**
 * Apply half-open `[start, end)` patches strictly in reverse offset order.
 * Rejects overlapping ranges so untouched XML bytes remain 100% identical.
 *
 * @param {string} xml
 * @param {Array<{ start: number, end: number, replacement: string }>} patches
 * @returns {string}
 */
export function applyReverseHalfOpenPatches(xml, patches) {
  const sorted = [...patches].sort((a, b) => b.start - a.start)
  for (let i = 0; i < sorted.length; i += 1) {
    const p = sorted[i]
    if (p.start < 0 || p.end < p.start || p.end > xml.length) {
      throw new RangeError(`Invalid patch range [${p.start}, ${p.end})`)
    }
    if (i > 0 && p.end > sorted[i - 1].start) {
      throw new Error(`Overlapping XML patch ranges detected around offset ${p.end}`)
    }
  }
  let out = xml
  for (const p of sorted) {
    out = out.slice(0, p.start) + p.replacement + out.slice(p.end)
  }
  return out
}
