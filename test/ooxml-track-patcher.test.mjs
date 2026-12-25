import test from 'node:test'
import assert from 'node:assert/strict'
import {
  applyReverseHalfOpenPatches,
  buildTrackedReplacement,
  ensureTrackChangesSetting,
  nextUniqueWId,
  wrapCommentAnchor,
} from '../src/ooxml-track-patcher.mjs'

test('enforces all 5 OOXML tracked-changes invariants', () => {
  const sample = '<w:document><w:body><w:p w:id="41"><w:r><w:rPr><w:rFonts w:eastAsia="仿宋_GB2312"/></w:rPr><w:t>原文</w:t></w:r></w:p></w:body></w:document>'
  const startId = nextUniqueWId(sample)
  assert.equal(startId, 42)

  const { xml, nextId } = buildTrackedReplacement({
    delText: '原文',
    insText: '修订文',
    rPrXml: '<w:rPr><w:rFonts w:eastAsia="仿宋_GB2312"/></w:rPr>',
    author: 'Auditor',
    utcDate: '2026-12-25T14:00:00Z',
    startId,
  })
  assert.equal(nextId, 44)
  assert.ok(xml.includes('w:id="42"'))
  assert.ok(xml.includes('w:id="43"'))
  assert.ok(xml.includes('xml:space="preserve"'))
  assert.ok(xml.includes('w:eastAsia="仿宋_GB2312"'))

  const anchored = wrapCommentAnchor({ commentId: 44, innerXml: xml })
  assert.ok(anchored.includes('<w:commentRangeStart w:id="44"/>'))
  assert.ok(anchored.includes('<w:commentRangeEnd w:id="44"/>'))
  assert.ok(anchored.includes('<w:commentReference w:id="44"/>'))

  const settings = ensureTrackChangesSetting('<w:settings><w:zoom w:percent="100"/></w:settings>')
  assert.ok(settings.includes('<w:trackChanges/>'))
  assert.equal(ensureTrackChangesSetting(settings), settings)

  const patched = applyReverseHalfOpenPatches('AABBCCDD', [
    { start: 0, end: 2, replacement: 'XX' },
    { start: 6, end: 8, replacement: 'YY' },
  ])
  assert.equal(patched, 'XXBBCCYY')
})
