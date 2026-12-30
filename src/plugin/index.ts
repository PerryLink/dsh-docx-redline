/** DSH Host entry for SKU-01 S1 (DOCX inspect + no-change roundtrip). */

import path from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import { createTools } from './tools.js'
import { openDocxTable } from './storage.js'

export const name = 'dsh-docx-redline'
export const inject = ['tools', 'storageDomain']

export async function apply(ctx: Context): Promise<void> {
  const baseDir =
    process.env.DSH_DOCX_HOME ??
    path.join(process.env.DSH_HOME ?? process.cwd(), 'storages', 'dsh-docx-redline')
  const roots = (process.env.DSH_DOCX_INPUT_ROOTS ?? process.cwd())
    .split(path.delimiter)
    .map((entry) => entry.trim())
    .filter(Boolean)
  const fiber = (ctx as { fiber?: { isDisposed?: boolean; uid?: number | null; signal?: AbortSignal } }).fiber
  if (fiber?.isDisposed || fiber?.signal?.aborted || fiber?.uid === null) return
  const table = await openDocxTable(ctx)
  if (fiber?.isDisposed || fiber?.signal?.aborted || fiber?.uid === null) return
  const registerTools = () => {
    const disposers = createTools({ table, baseDir, inputRoots: roots }).map((tool) => ctx.tools.register(tool))
    return () => {
      for (let i = disposers.length - 1; i >= 0; i -= 1) {
        if (typeof disposers[i] === 'function') disposers[i]()
      }
    }
  }
  if (typeof ctx.effect === 'function') ctx.effect(registerTools, 'dsh-docx-redline: tools')
  else registerTools()
}
