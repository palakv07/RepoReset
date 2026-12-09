import { Github, Image as ImageIcon } from 'lucide-react'
import { btn } from './ui'

interface Props {
  dark: boolean
  wallpaperNumber: number
  wallpaperCount: number
  onToggle: () => void
}

export default function Header({ dark, wallpaperNumber, wallpaperCount, onToggle }: Props) {
  return (
    <header className="topbar flex items-center gap-3 px-6 py-3">
      <b className="text-lg tracking-tight">RepoReset</b>
      <span className="hidden text-sm text-neutral-500 sm:inline">Repository cleaner</span>
      <span className="flex-1" />
      <a className={`${btn} topbar-link`} href="https://github.com/palakv07/RepoReset.git" target="_blank" rel="noreferrer">
        <Github size={16} /><span>GitHub</span>
      </a>
      <button
        className={`${btn} wallpaper-toggle`}
        onClick={onToggle}
        aria-label={`Next wallpaper. Current wallpaper ${wallpaperNumber} of ${wallpaperCount}. ${dark ? 'Dark' : 'Light'} theme.`}
        title={`Wallpaper ${wallpaperNumber} of ${wallpaperCount} · ${dark ? 'Dark' : 'Light'} theme`}
      >
        <ImageIcon size={16} /><span className="wallpaper-count">{wallpaperNumber}/{wallpaperCount}</span>
      </button>
    </header>
  )
}
