import type { Analysis } from '../types'
import { card, tag } from './ui'

const Group = ({ title, items }: { title: string; items: string[] }) => (
  <div className="mb-2"><div className="text-sm font-medium">{title}</div>
    {items.length ? items.map(i => <span key={i} className={tag}>{i}</span>) : <span className="text-sm text-neutral-500">none detected</span>}</div>
)

export default function TechStack({ a }: { a: Analysis }) {
  return (
    <section className={card}>
      <h2 className="font-semibold mb-3">Tech stack</h2>
      <Group title="Languages" items={a.langs.slice(0, 5).map(l => `${l[0]} (${l[1]})`)} />
      <Group title="Frameworks (from config files)" items={a.fw} />
      <Group title="Build tools" items={a.bt} />
      <Group title="Package managers" items={a.pm} />
      <Group title="Manifests" items={a.man} />
    </section>
  )
}
