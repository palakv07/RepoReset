export interface Blob { path: string; size: number }
export interface Repo {
  o: string; r: string; url: string; branch: string; sha: string
  description: string | null; stars: number; license: string | null
  truncated: boolean; skipped: number; blobs: Blob[]; size: number
}
export interface Entry { p: string; c: 'high' | 'medium' | 'low'; w: string }
export interface Cmd { k: string; t: string; i: boolean }
export interface Analysis {
  langs: [string, number][]; fw: string[]; bt: string[]; pm: string[]; man: string[]
  ent: Entry[]; cmds: Cmd[]; keys: string[]
}
