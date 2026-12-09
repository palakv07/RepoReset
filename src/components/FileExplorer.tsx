import { useState } from 'react'
import { File, Folder } from 'lucide-react'
import { btn, card } from './ui'
import { LEGAL } from '../services/cleanup'

interface N { d: Record<string, N>; f: string[] }
const build = (ps: string[]) => { const r: N = { d: {}, f: [] }; for (const p of ps) { let n = r; const s = p.split('/'); for (const x of s.slice(0, -1)) n = n.d[x] ??= { d: {}, f: [] }; n.f.push(p) } return r }
const under = (n: N): string[] => [...n.f, ...Object.values(n.d).flatMap(under)]

interface Ctl { inc: (p: string) => boolean; onFile: (p: string, v: boolean) => void; onDir: (ps: string[], v: boolean) => void }

function FileRow({ p, label, c }: { p: string; label: string; c: Ctl }) {
  const legal = LEGAL.test(p)
  return (
    <label className={`flex items-center gap-2 py-0.5 ${legal ? 'opacity-60' : ''}`} title={legal ? 'Legal file: always kept' : undefined}>
      <input type="checkbox" checked={c.inc(p)} disabled={legal} onChange={e => c.onFile(p, e.target.checked)} />
      <File size={14} /> {label}
    </label>
  )
}

function Tree({ n, c }: { n: N; c: Ctl }) {
  return (
    <>
      {Object.keys(n.d).sort().map(k => {
        const all = under(n.d[k]), on = all.filter(c.inc).length
        return (
          <details key={k} className="ml-4">
            <summary className="cursor-pointer py-0.5">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={on === all.length} ref={el => { if (el) el.indeterminate = on > 0 && on < all.length }} onChange={e => c.onDir(all, e.target.checked)} />
                <Folder size={14} /> {k} <span className="text-xs text-neutral-500">{all.length}</span>
              </label>
            </summary>
            <Tree n={n.d[k]} c={c} />
          </details>
        )
      })}
      {n.f.sort().map(p => <div key={p} className="ml-4"><FileRow p={p} label={p.split('/').pop()!} c={c} /></div>)}
    </>
  )
}

interface Props extends Ctl { paths: string[]; selected: number; onAll: () => void; onNone: () => void }

export default function FileExplorer({ paths, selected, onAll, onNone, ...c }: Props) {
  const [q, setQ] = useState('')
  const hits = q ? paths.filter(p => p.toLowerCase().includes(q.toLowerCase())).slice(0, 500) : []
  return (
    <section className={card}>
      <h2 className="font-semibold mb-3">Files</h2>
      <div className="flex flex-wrap gap-2">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search files" aria-label="Search files" className="flex-1 min-w-40 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-1.5 text-sm" />
        <button className={btn} onClick={onAll}>Select all</button>
        <button className={btn} onClick={onNone}>Deselect all</button>
      </div>
      <div className="text-sm text-neutral-500 mt-2">{selected} of {paths.length} files selected</div>
      <div className="mt-2 max-h-[460px] overflow-auto rounded-lg border border-neutral-200 dark:border-neutral-800 p-2 text-sm">
        {q ? (hits.length ? hits.map(p => <FileRow key={p} p={p} label={p} c={c} />) : <span className="text-neutral-500">No files match.</span>) : <Tree n={build(paths)} c={c} />}
      </div>
    </section>
  )
}
