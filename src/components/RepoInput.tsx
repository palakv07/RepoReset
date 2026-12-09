import { useState } from 'react'
import { btnPrimary } from './ui'

interface Props { onSubmit: (url: string) => void; loading: boolean; status: string; error: string }

export default function RepoInput({ onSubmit, loading, status, error }: Props) {
  const [url, setUrl] = useState('')
  return (
    <form className="repo-form" onSubmit={e => { e.preventDefault(); onSubmit(url) }}>
      <label htmlFor="repository-url" className="text-sm font-medium">GitHub repository URL</label>
      <div className="repo-input-row">
        <input id="repository-url" value={url} onChange={e => setUrl(e.target.value)} aria-label="GitHub repository URL" placeholder="https://github.com/owner/repo"
          className="repo-url-input" />
        <button className={`${btnPrimary} repo-submit`} disabled={loading}>{loading ? 'Analyzing…' : 'Analyze repo'}</button>
      </div>
      {loading && <div role="status" className="text-sm text-neutral-500">{status}</div>}
      {error && <div role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</div>}
    </form>
  )
}
