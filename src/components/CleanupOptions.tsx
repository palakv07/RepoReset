import { RULES } from '../services/cleanup'
import { card } from './ui'

interface Props { rules: Set<string>; onToggle: (k: string) => void; excluded: string[] }

export default function CleanupOptions({ rules, onToggle, excluded }: Props) {
  return (
    <section className={card}>
      <h2 className="font-semibold mb-3">Cleanup</h2>
      {Object.entries(RULES).map(([k, [label]]) => (
        <label key={k} className="flex items-center gap-2 py-0.5 text-sm"><input type="checkbox" checked={rules.has(k)} onChange={() => onToggle(k)} /> {label}</label>
      ))}
      <p className="text-xs text-neutral-500 mt-3">LICENSE, NOTICE and COPYRIGHT files are always kept. Git history is never included.</p>
      <h3 className="font-medium mt-4 text-sm">Excluded from ZIP ({excluded.length})</h3>
      <ul className="max-h-40 overflow-auto list-disc pl-5 text-xs text-neutral-500">
        {excluded.slice(0, 300).map(p => <li key={p}>{p}</li>)}
        {excluded.length > 300 && <li>…and {excluded.length - 300} more</li>}
      </ul>
    </section>
  )
}
