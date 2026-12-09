import type { Repo } from '../types'
import { safePath } from './cleanup'

export const LIMITS = { files: 2000, bytes: 100e6 }

export function parseRepoUrl(s: string): { o: string; r: string } | null {
  let u: URL
  try { u = new URL(s.trim()) } catch { return null }
  if (u.protocol !== 'https:' || u.hostname !== 'github.com') return null
  const p = u.pathname.split('/').filter(Boolean)
  if (p.length < 2) return null
  const o = p[0], r = p[1].replace(/\.git$/, '')
  return /^[A-Za-z0-9-]{1,39}$/.test(o) && /^[A-Za-z0-9._-]{1,100}$/.test(r) && r !== '.' && r !== '..' ? { o, r } : null
}

async function api(path: string) {
  let res: Response
  try { res = await fetch('https://api.github.com' + path, { headers: { Accept: 'application/vnd.github+json' } }) }
  catch { throw new Error('Network error. Check your connection and try again.') }
  if (res.status === 404) throw new Error('Repository not found, or it is private. Only public repositories are supported.')
  if (res.status === 403 || res.status === 429) throw new Error('GitHub API rate limit reached (60 requests/hour without a token). Try again later.')
  if (!res.ok) throw new Error(`GitHub returned an error (${res.status}).`)
  return res.json()
}

export async function fetchRepo(input: string): Promise<Repo> {
  const pr = parseRepoUrl(input)
  if (!pr) throw new Error('Enter a URL like https://github.com/owner/repository.')
  const m = await api(`/repos/${pr.o}/${pr.r}`)
  if (m.size === 0) throw new Error('This repository is empty.')
  const t = await api(`/repos/${pr.o}/${pr.r}/git/trees/${encodeURIComponent(m.default_branch)}?recursive=1`)
  const items = t.tree as { type: string; mode: string; path: string; size?: number }[]
  const blobs = items.filter(x => x.type === 'blob' && x.mode !== '120000' && safePath(x.path)).map(x => ({ path: x.path, size: x.size ?? 0 }))
  const size = blobs.reduce((a, b) => a + b.size, 0)
  if (blobs.length > LIMITS.files) throw new Error(`Too large: ${blobs.length} files (limit ${LIMITS.files}).`)
  if (size > LIMITS.bytes) throw new Error(`Too large: ${(size / 1e6).toFixed(0)} MB (limit 100 MB).`)
  const l = m.license
  return {
    ...pr, url: `https://github.com/${pr.o}/${pr.r}`, branch: m.default_branch, sha: t.sha,
    description: m.description, stars: m.stargazers_count, truncated: !!t.truncated,
    skipped: items.filter(x => x.type === 'commit' || x.mode === '120000').length, blobs, size,
    license: l ? (l.spdx_id && l.spdx_id !== 'NOASSERTION' ? l.spdx_id : l.name) : null,
  }
}

export const rawUrl = (r: Pick<Repo, 'o' | 'r' | 'sha'>, p: string) =>
  `https://raw.githubusercontent.com/${r.o}/${r.r}/${r.sha}/${p.split('/').map(encodeURIComponent).join('/')}`

export async function fetchText(r: Repo, p: string): Promise<string | null> {
  try { const res = await fetch(rawUrl(r, p)); return res.ok ? await res.text() : null } catch { return null }
}
