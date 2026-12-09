/** Cleanup rules. Legal files are NEVER excluded, whatever the rules or manual choices say. */
export const LEGAL = /(^|\/)(LICEN[CS]E|NOTICE|COPYRIGHT|COPYING|UNLICENSE)([.-][^/]*)?$/i

export const RULES: Record<string, [string, (p: string) => boolean]> = {
  gh: ['Remove .github/ (workflows, templates)', p => /^\.github\//.test(p)],
  contrib: ['Remove CONTRIBUTING.md', p => /^CONTRIBUTING(\.md)?$/i.test(p)],
  coc: ['Remove CODE_OF_CONDUCT.md', p => /^CODE_OF_CONDUCT(\.md)?$/i.test(p)],
  art: ['Remove generated artifacts (node_modules, dist, build…)', p => /(^|\/)(node_modules|dist|build|__pycache__|\.next)\//.test(p) || /\.DS_Store$/.test(p)],
  readme: ['Remove README', p => /^README(\.[a-z]+)?$/i.test(p)],
  change: ['Remove CHANGELOG', p => /^CHANGELOG(\.[a-z]+)?$/i.test(p)],
  docs: ['Remove docs/', p => /^docs?\//i.test(p)],
  tests: ['Remove tests/', p => /(^|\/)(tests?|__tests__|spec)\//i.test(p)],
  examples: ['Remove examples/', p => /^examples?\//i.test(p)],
}
export const DEFAULT_RULES = ['gh', 'contrib', 'coc', 'art']

export function isIncluded(p: string, rules: Set<string>, manual: Record<string, boolean>): boolean {
  if (LEGAL.test(p)) return true
  if (p in manual) return manual[p]
  return ![...rules].some(k => RULES[k][1](p))
}

/** Rejects traversal, absolute and backslash paths, and anything touching .git. */
export const safePath = (p: string) =>
  !!p && !p.startsWith('/') && !p.includes('\\') && !p.split('/').some(x => x === '..' || x === '.' || x === '.git')
