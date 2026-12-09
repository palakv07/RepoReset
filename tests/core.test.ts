import { describe, expect, it } from 'vitest'
import { parseRepoUrl } from '../src/services/github'
import { DEFAULT_RULES, isIncluded, safePath } from '../src/services/cleanup'
import { analyzeFiles } from '../src/services/analyzer'

describe('parseRepoUrl', () => {
  it('accepts github repo URLs', () => {
    expect(parseRepoUrl('https://github.com/nrjdalal/gitpick')).toEqual({ o: 'nrjdalal', r: 'gitpick' })
    expect(parseRepoUrl('https://github.com/a/b.git/')).toEqual({ o: 'a', r: 'b' })
  })
  it('rejects other hosts, http, and incomplete URLs', () => {
    for (const u of ['https://gitlab.com/a/b', 'http://github.com/a/b', 'https://github.com/a', 'https://github.com.evil.io/a/b', 'nope']) expect(parseRepoUrl(u)).toBeNull()
  })
})

describe('cleanup', () => {
  const rules = new Set(DEFAULT_RULES)
  it('excludes repo metadata but keeps legal files even when manually deselected', () => {
    expect(isIncluded('.github/workflows/ci.yml', rules, {})).toBe(false)
    expect(isIncluded('LICENSE', rules, { LICENSE: false })).toBe(true)
    expect(isIncluded('NOTICE.md', rules, { 'NOTICE.md': false })).toBe(true)
    expect(isIncluded('package.json', rules, {})).toBe(true)
  })
  it('rejects unsafe paths', () => {
    for (const p of ['../x', '/etc/passwd', 'a/../b', '.git/config', 'a\\b']) expect(safePath(p)).toBe(false)
    expect(safePath('src/App.tsx')).toBe(true)
  })
})

describe('analyzer', () => {
  it('detects React + Vite and real scripts', () => {
    const pkg = JSON.stringify({ scripts: { dev: 'vite', build: 'vite build' }, dependencies: { react: '^18' }, devDependencies: { vite: '^6' } })
    const a = analyzeFiles(['package.json', 'pnpm-lock.yaml', 'src/main.tsx'], { 'package.json': pkg })
    expect(a.fw.join()).toMatch(/React/)
    expect(a.cmds.map(c => c.t)).toEqual(['pnpm install', 'pnpm dev', 'pnpm build'])
    expect(a.ent[0].p).toBe('src/main.tsx')
  })
  it('does not claim frameworks from file extensions alone', () => {
    expect(analyzeFiles(['a.py', 'b.jsx'], {}).fw).toEqual([])
  })
  it('detects FastAPI and Rust', () => {
    expect(analyzeFiles(['requirements.txt', 'main.py'], { 'requirements.txt': 'fastapi==0.1\nuvicorn' }).fw[0]).toMatch(/FastAPI/)
    expect(analyzeFiles(['Cargo.toml', 'src/main.rs'], {}).cmds.map(c => c.t)).toEqual(['cargo build', 'cargo run'])
  })
  it('lists env var names only', () => {
    expect(analyzeFiles(['.env.example'], { '.env.example': 'API_KEY=secret123\n# c\nPORT=3000' }).keys).toEqual(['API_KEY', 'PORT'])
  })
})
