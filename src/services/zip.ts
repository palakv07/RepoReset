import JSZip from 'jszip'
import type { Repo } from '../types'
import { rawUrl } from './github'
import { safePath } from './cleanup'

/** Downloads the selected files (8 in parallel) and zips them under "<repo>-clean/". Throws if any file fails. */
export async function buildZip(repo: Repo, paths: string[], setup: string | null, onProgress: (done: number, total: number) => void): Promise<Blob> {
  const zip = new JSZip()
  const root = zip.folder(`${repo.r}-clean`)! // generate from `zip`, not `root`, or the folder prefix is dropped
  const queue = paths.filter(safePath)
  const total = queue.length, failed: string[] = []
  let done = 0
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let p = queue.shift(); p !== undefined; p = queue.shift()) {
      try {
        const res = await fetch(rawUrl(repo, p))
        if (!res.ok) throw new Error()
        root.file(p, await res.arrayBuffer())
      } catch { failed.push(p) }
      onProgress(++done, total)
    }
  }))
  if (failed.length) throw new Error(`Could not download ${failed.length} file(s), e.g. ${failed[0]}. Retry in a moment.`)
  if (setup) root.file('SETUP.md', setup)
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' })
}
