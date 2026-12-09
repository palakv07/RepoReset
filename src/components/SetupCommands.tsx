import { useState } from 'react'
import { Copy } from 'lucide-react'
import type { Cmd } from '../types'
import { card } from './ui'

export default function SetupCommands({ cmds, keys }: { cmds: Cmd[]; keys: string[] }) {
  const [copied, setCopied] = useState('')
  const copy = (t: string) => { navigator.clipboard?.writeText(t); setCopied(t); setTimeout(() => setCopied(''), 1200) }
  return (
    <section className={card}>
      <h2 className="font-semibold mb-3">Setup commands</h2>
      {cmds.map(c => (
        <div key={c.t} className="mb-2">
          <div className="text-xs text-neutral-500">{c.k}{c.i && ' · inferred'}</div>
          <pre className="flex justify-between gap-2 rounded-lg border border-neutral-200 dark:border-neutral-800 px-3 py-1.5 text-sm"><code>{c.t}</code>
            <button onClick={() => copy(c.t)} aria-label={`Copy ${c.t}`}>{copied === c.t ? 'Copied' : <Copy size={14} />}</button></pre>
        </div>
      ))}
      {!cmds.length && <p className="text-sm text-neutral-500">No known project type detected.</p>}
      {keys.length > 0 && <p className="text-sm text-amber-600 dark:text-amber-400">Needs environment variables: {keys.join(', ')}</p>}
    </section>
  )
}
