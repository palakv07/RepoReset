# RepoReset

**Your code. A fresh start.** A free, client-side GitHub repository cleaner and analyzer. Paste a public repo URL, pick the files you want, and download a clean ZIP with no Git history.

## Video Demonstration


https://github.com/user-attachments/assets/9f8be7f7-28d4-43f1-8103-60465a4077c1



## Features
- Strict `github.com` URL validation, default-branch detection, file tree via GitHub's REST API
- File explorer with file/folder checkboxes, search, select/deselect all
- Cleanup presets with a live preview of every excluded file
- **Legal files are always kept** (LICENSE, NOTICE, COPYRIGHT, COPYING); the repo license is displayed, with a warning if none exists
- Rule-based tech-stack, entry-point and setup-command detection (evidence from config files, guesses labelled "inferred")
- ZIP generation in the browser (JSZip) with optional generated `SETUP.md`
- Light/dark theme, single page, no backend, no API keys

## Structure
```
src/components/   UI (Header, Hero, RepoInput, FileExplorer, CleanupOptions, TechStack, EntryPoints, SetupCommands, DownloadPanel)
src/services/     github.ts (fetching), analyzer.ts (detection), cleanup.ts (rules, path safety), zip.ts (ZIP build)
tests/            Vitest unit tests for the core logic
```

## Development
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run build      # type-check + production build in dist/
```


## Limitations
- Public repositories only. Unauthenticated GitHub API calls are limited to 60/hour per IP.
- Limits: 2,000 files and 100 MB per repository. Symlinks and submodules are skipped.
- Files are fetched individually from `raw.githubusercontent.com`, so large repos are slower than a single archive download.
- Not yet tested: browser end-to-end flows against real repositories (only unit tests exist).

## Legal
RepoReset does not remove license files, notices or copyright headers, and is not a tool for stripping attribution. Respect the license of any repository you copy.

## License
MIT
