import { useState } from 'react'
import { btnPrimary, card } from './ui'
import { buildZip } from '../services/zip'
import { setupMd } from '../services/analyzer'
import type { Analysis, Repo } from '../types'

interface Props { repo: Repo; a: Analysis; included: string[]; excluded: number }

export default function DownloadPanel({ repo, a, included, excluded }: Props) {
  const [withSetup, setWithSetup] = useState(true)
  const [pct, setPct] = useState<number | null>(null)
  const [err, setErr] = useState('')
  const [res, setRes] = useState<{ name: string; kb: number; url: string } | null>(null)

  const run = async () => {
    if (!included.length) return setErr('Select at least one file.')
    setErr(''); setRes(null); setPct(0)
    try {
      const blob = await buildZip(repo, included, withSetup ? setupMd(repo, a) : null, (d, t) => setPct(Math.round((d / t) * 100)))
      const name = `${repo.r}-clean.zip`, url = URL.createObjectURL(blob)
      setRes({ name, kb: Math.round(blob.size / 1024), url })
      Object.assign(document.createElement('a'), { href: url, download: name }).click()
    } catch (e) { setErr((e as Error).message) }
    setPct(null)
  }

  return (
    <section className={card}>
      <h2 className="font-semibold mb-3">Download</h2>
      <label className="flex items-center gap-2 text-sm mb-3"><input type="checkbox" checked={withSetup} onChange={e => setWithSetup(e.target.checked)} /> Include generated SETUP.md</label>
      <button className={btnPrimary} onClick={run} disabled={pct !== null}>{pct !== null ? `Building… ${pct}%` : 'Build ZIP'}</button>
      {err && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{err}</p>}
      {res && (
        <p className="mt-3 text-sm"><b>{res.name}</b> · {included.length} files included · {excluded} excluded · {res.kb} KB{' '}
          <a className="underline" href={res.url} download={res.name}>Download again</a></p>
      )}
    </section>
  )
}
