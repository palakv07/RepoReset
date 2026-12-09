import type { Analysis, Cmd, Entry, Repo } from '../types'
import { fetchText } from './github'

type Files = Record<string, string | undefined>
const EXT: Record<string, string> = { js: 'JavaScript', jsx: 'JavaScript', mjs: 'JavaScript', ts: 'TypeScript', tsx: 'TypeScript', py: 'Python', java: 'Java', kt: 'Kotlin', rs: 'Rust', go: 'Go', php: 'PHP', cs: 'C#', cpp: 'C++', cc: 'C++', c: 'C', rb: 'Ruby', swift: 'Swift', html: 'HTML', css: 'CSS', scss: 'CSS', vue: 'Vue SFC', svelte: 'Svelte' }
export const CONFIG_FILES = ['package.json', 'requirements.txt', 'pyproject.toml', 'pom.xml', 'build.gradle', 'build.gradle.kts', 'Cargo.toml', '.env.example', '.env.sample']

export function languages(paths: string[]): [string, number][] {
  const c: Record<string, number> = {}
  for (const p of paths) {
    const l = EXT[(p.split('.').pop() || '').toLowerCase()]
    if (l && !/(^|\/)(node_modules|vendor)\//.test(p)) c[l] = (c[l] || 0) + 1
  }
  return Object.entries(c).sort((a, b) => b[1] - a[1])
}

const json = (s?: string) => { try { return s ? JSON.parse(s) : null } catch { return null } }

/** Frameworks are detected from configuration evidence only, never from file extensions. */
export function detect(paths: string[], files: Files) {
  const has = (n: string) => paths.some(p => p === n || p.endsWith('/' + n))
  const fw: string[] = [], bt: string[] = [], pm: string[] = [], man: string[] = []
  const pj = json(files['package.json'])
  const py = ((files['requirements.txt'] || '') + (files['pyproject.toml'] || '')).toLowerCase()
  if (pj) {
    man.push('package.json')
    const d = { ...pj.dependencies, ...pj.devDependencies }
    for (const [k, n] of [['react', 'React'], ['next', 'Next.js'], ['vue', 'Vue'], ['@angular/core', 'Angular'], ['express', 'Express'], ['vite', 'Vite'], ['svelte', 'Svelte'], ['tailwindcss', 'Tailwind CSS']]) if (d[k]) fw.push(`${n} (package.json)`)
    if (d.vite) bt.push('Vite'); if (d.webpack) bt.push('Webpack')
  }
  for (const [k, n] of [['fastapi', 'FastAPI'], ['django', 'Django'], ['flask', 'Flask'], ['torch', 'PyTorch'], ['tensorflow', 'TensorFlow']]) if (new RegExp(`(^|[^a-z])${k}([^a-z]|$)`, 'm').test(py)) fw.push(`${n} (Python deps)`)
  if (files['requirements.txt']) man.push('requirements.txt')
  if (files['pyproject.toml']) man.push('pyproject.toml')
  if (has('pom.xml')) { man.push('pom.xml'); bt.push('Maven'); if (/spring-boot/.test(files['pom.xml'] || '')) fw.push('Spring Boot (pom.xml)') }
  if (has('build.gradle') || has('build.gradle.kts')) { man.push('build.gradle'); bt.push('Gradle'); if (/spring-boot/.test(files['build.gradle'] || files['build.gradle.kts'] || '')) fw.push('Spring Boot (Gradle)') }
  if (has('Cargo.toml')) { man.push('Cargo.toml'); bt.push('Cargo') }
  if (has('go.mod')) { man.push('go.mod'); bt.push('Go modules') }
  if (has('package-lock.json')) pm.push('npm'); if (has('pnpm-lock.yaml')) pm.push('pnpm'); if (has('yarn.lock')) pm.push('yarn'); if (has('bun.lockb') || has('bun.lock')) pm.push('bun')
  if (pj && !pm.length) pm.push('npm (no lockfile)')
  return { fw, bt, pm, man, pj: pj as Record<string, any> | null }
}

export function entries(paths: string[], pj: Record<string, any> | null): Entry[] {
  const out: Entry[] = []
  const add = (p: string, c: Entry['c'], w: string) => { if (paths.includes(p)) out.push({ p, c, w }) }
  if (pj?.main) out.push({ p: pj.main, c: 'high', w: 'package.json "main"' })
  for (const p of ['src/main.tsx', 'src/main.jsx', 'src/index.tsx', 'src/index.jsx', 'src/main.ts', 'src/main.js']) add(p, 'high', 'front-end entry')
  for (const p of ['app/page.tsx', 'app/layout.tsx', 'src/app/page.tsx', 'pages/index.tsx', 'pages/index.js']) add(p, 'high', 'Next.js route')
  for (const p of ['manage.py', 'main.py', 'app.py', 'src/main.rs', 'main.go', 'cmd/main.go']) add(p, p === 'manage.py' ? 'high' : 'medium', 'conventional name')
  for (const p of ['index.js', 'server.js', 'src/index.js', 'src/server.js']) add(p, 'medium', 'conventional name')
  for (const p of paths.filter(p => /(^|\/)(Main|Application)\.java$/.test(p))) out.push({ p, c: 'medium', w: 'Java naming convention' })
  return out.filter((e, i) => out.findIndex(x => x.p === e.p) === i)
}

/** Commands come from real scripts/manifests; guesses are flagged i:true ("inferred"). */
export function commands(d: ReturnType<typeof detect>, paths: string[]): Cmd[] {
  const c: Cmd[] = [], has = (n: string) => paths.includes(n), pj = d.pj
  if (pj) {
    const m = has('pnpm-lock.yaml') ? 'pnpm' : has('yarn.lock') ? 'yarn' : has('bun.lockb') || has('bun.lock') ? 'bun' : 'npm'
    const run = (s: string) => (m === 'npm' ? `npm run ${s}` : `${m} ${s}`)
    c.push({ k: 'Install', t: `${m} install`, i: false })
    for (const s of ['dev', 'start', 'build', 'test']) if (pj.scripts?.[s]) c.push({ k: s === 'build' ? 'Build' : s === 'test' ? 'Test' : 'Run', t: s === 'start' && m === 'npm' ? 'npm start' : run(s), i: false })
  }
  if (has('requirements.txt') || has('pyproject.toml')) {
    c.push({ k: 'Setup', t: 'python -m venv .venv', i: true })
    c.push(has('requirements.txt') ? { k: 'Install', t: 'pip install -r requirements.txt', i: false } : { k: 'Install', t: 'pip install .', i: true })
    const e = ['manage.py', 'main.py', 'app.py'].find(has)
    if (e) c.push({ k: 'Run', t: e === 'manage.py' ? 'python manage.py runserver' : `python ${e}`, i: true })
  }
  if (has('pom.xml')) { c.push({ k: 'Install', t: 'mvn install', i: false }); if (d.fw.some(f => /Spring/.test(f))) c.push({ k: 'Run', t: 'mvn spring-boot:run', i: true }) }
  if (has('build.gradle') || has('build.gradle.kts')) { const g = has('gradlew') ? './gradlew' : 'gradle'; c.push({ k: 'Build', t: `${g} build`, i: false }); if (d.fw.some(f => /Spring/.test(f))) c.push({ k: 'Run', t: `${g} bootRun`, i: true }) }
  if (has('Cargo.toml')) c.push({ k: 'Build', t: 'cargo build', i: false }, { k: 'Run', t: 'cargo run', i: false })
  if (has('go.mod')) c.push({ k: 'Build', t: 'go build ./...', i: true }, { k: 'Run', t: 'go run .', i: true })
  return c
}

/** Names only: values of environment variables are never read into the UI. */
export const envKeys = (txt = '') => txt.split('\n').map(l => l.match(/^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=/)?.[1]).filter((x): x is string => !!x)

export function analyzeFiles(paths: string[], files: Files): Analysis {
  const d = detect(paths, files)
  return { langs: languages(paths), fw: d.fw, bt: d.bt, pm: d.pm, man: d.man, ent: entries(paths, d.pj), cmds: commands(d, paths), keys: envKeys(files['.env.example'] ?? files['.env.sample']) }
}

export async function analyzeRepo(repo: Repo): Promise<Analysis> {
  const paths = repo.blobs.map(b => b.path), files: Files = {}
  await Promise.all(CONFIG_FILES.filter(n => paths.includes(n)).map(async n => { files[n] = (await fetchText(repo, n)) ?? undefined }))
  return analyzeFiles(paths, files)
}

export function setupMd(repo: Repo, a: Analysis): string {
  return `# ${repo.r} — setup

Generated by RepoReset from ${repo.url} (branch \`${repo.branch}\`).

## Detected
- Languages: ${a.langs.slice(0, 4).map(l => l[0]).join(', ') || 'n/a'}
- Frameworks: ${a.fw.join(', ') || 'none detected'}
- Build tools: ${a.bt.join(', ') || 'n/a'}

## Commands
${a.cmds.map(c => `- ${c.k}: \`${c.t}\`${c.i ? ' (inferred)' : ''}`).join('\n') || '- none detected'}

## Entry points
${a.ent.map(e => `- \`${e.p}\` (${e.c}: ${e.w})`).join('\n') || '- none detected'}

## Environment variables
${a.keys.map(k => `- \`${k}\``).join('\n') || '- none documented'}

## License
${repo.license ?? 'No license detected — check with the original author before reuse.'}
`
}
