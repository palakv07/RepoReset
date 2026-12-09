import { useEffect, useMemo, useState } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import RepoInput from './components/RepoInput'
import FileExplorer from './components/FileExplorer'
import CleanupOptions from './components/CleanupOptions'
import TechStack from './components/TechStack'
import EntryPoints from './components/EntryPoints'
import SetupCommands from './components/SetupCommands'
import DownloadPanel from './components/DownloadPanel'
import { card } from './components/ui'
import { fetchRepo } from './services/github'
import { analyzeRepo } from './services/analyzer'
import { DEFAULT_RULES, LEGAL, isIncluded } from './services/cleanup'
import type { Analysis, Repo } from './types'

const wallpaperUrl = (file: string) => `${import.meta.env.BASE_URL}${file}`

const WALLPAPERS = [
  { src: wallpaperUrl('Wallpaper1.jpg'), theme: 'dark' },
  { src: wallpaperUrl('Wallpaper2.jpg'), theme: 'dark' },
  { src: wallpaperUrl('Wallpaper3.jpg'), theme: 'dark' },
  { src: wallpaperUrl('Wallpaper4.jpg'), theme: 'dark' },
  { src: wallpaperUrl('Wallpaper5.jpg'), theme: 'dark' },
  { src: wallpaperUrl('Wallpaper6.jpg'), theme: 'dark' },
] as const

export default function App() {
  const [wallpaperIndex, setWallpaperIndex] = useState(0)
  const wallpaper = WALLPAPERS[wallpaperIndex]
  const dark = wallpaper.theme === 'dark'
  const [repo, setRepo] = useState<Repo | null>(null)
  const [a, setA] = useState<Analysis | null>(null)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [rules, setRules] = useState(new Set(DEFAULT_RULES))
  const [manual, setManual] = useState<Record<string, boolean>>({})

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])
  const paths = useMemo(() => repo?.blobs.map(b => b.path) ?? [], [repo])
  const inc = (p: string) => isIncluded(p, rules, manual)
  const included = paths.filter(inc)

  const analyze = async (url: string) => {
    setLoading(true); setError(''); setRepo(null); setA(null); setManual({}); setRules(new Set(DEFAULT_RULES))
    try {
      setStatus('Reading repository…'); const r = await fetchRepo(url)
      setStatus('Analyzing configuration…'); const an = await analyzeRepo(r)
      setRepo(r); setA(an)
    } catch (e) { setError((e as Error).message) }
    setLoading(false)
  }
  const setMany = (ps: string[], v: boolean) => setManual(m => ({ ...m, ...Object.fromEntries(ps.filter(p => !LEGAL.test(p)).map(p => [p, v])) }))

  return (
    <div className={`app-shell ${dark ? 'wallpaper-dark' : 'wallpaper-light'}`}>
      <div className={`wallpaper-backdrop ${dark ? 'wallpaper-dark' : 'wallpaper-light'}`} aria-hidden="true">
        <img key={wallpaper.src} src={wallpaper.src} alt="" />
      </div>
      <Header
        dark={dark}
        wallpaperNumber={wallpaperIndex + 1}
        wallpaperCount={WALLPAPERS.length}
        onToggle={() => setWallpaperIndex(index => (index + 1) % WALLPAPERS.length)}
      />
      <main className="app-main mx-auto max-w-5xl px-5 pt-12 pb-20 space-y-5">
        <section className="entry-card">
          <Hero />
          <RepoInput onSubmit={analyze} loading={loading} status={status} error={error} />
        </section>
        {repo && a && (
          <>
            <section className={card}>
              <h2 className="font-semibold"><a className="underline" href={repo.url}>{repo.o}/{repo.r}</a> <span className="text-neutral-500 font-normal">@ {repo.branch}</span></h2>
              <p className="text-sm text-neutral-500">{repo.description ?? 'No description'}</p>
              <p className="text-sm text-neutral-500 mt-1">{paths.length} files · {(repo.size / 1024).toFixed(0)} KB · ★ {repo.stars}</p>
              <p className={`text-sm mt-2 ${repo.license ? 'text-green-700 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'}`}>
                {repo.license ? `License: ${repo.license}` : 'No license detected. Without one you have no automatic right to reuse this code.'}</p>
              {repo.truncated && <p className="text-sm text-amber-600">GitHub truncated the file tree; the list may be incomplete.</p>}
              {repo.skipped > 0 && <p className="text-sm text-neutral-500">{repo.skipped} symlinks/submodules skipped.</p>}
            </section>
            <div className="grid gap-5 md:grid-cols-2"><TechStack a={a} /><div className="space-y-5"><EntryPoints entries={a.ent} /><SetupCommands cmds={a.cmds} keys={a.keys} /></div></div>
            <FileExplorer paths={paths} selected={included.length} inc={inc} onFile={(p, v) => setMany([p], v)} onDir={setMany} onAll={() => setMany(paths, true)} onNone={() => setMany(paths, false)} />
            <CleanupOptions rules={rules} excluded={paths.filter(p => !inc(p))}
              onToggle={k => { setManual({}); setRules(r => { const n = new Set(r); n.has(k) ? n.delete(k) : n.add(k); return n }) }} />
            <DownloadPanel repo={repo} a={a} included={included} excluded={paths.length - included.length} />
          </>
        )}
      </main>
    </div>
  )
}
