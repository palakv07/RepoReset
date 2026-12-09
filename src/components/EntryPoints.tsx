import type { Entry } from '../types'
import { card, tag } from './ui'

export default function EntryPoints({ entries }: { entries: Entry[] }) {
  return (
    <section className={card}>
      <h2 className="font-semibold mb-3">Entry points</h2>
      {entries.length ? entries.map(e => (
        <div key={e.p} className="text-sm py-0.5"><code>{e.p}</code> <span className={tag}>{e.c} confidence</span><span className="text-neutral-500">{e.w}</span></div>
      )) : <p className="text-sm text-neutral-500">None detected.</p>}
    </section>
  )
}
