import { ArrowUpRight, LogOut, Menu, Moon, Search, Sun, UserRound, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { usePreferences } from '../../contexts/PreferencesContext'
import { listSongs } from '../../services/songService'
import type { SongSummary } from '../../types/song'
import { songArtwork } from '../../utils/songArtwork'

export function Header({ onMenu }: { onMenu: () => void }) {
  const { darkMode, setDarkMode } = usePreferences()
  const { currentUser, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<{ query: string; songs?: SongSummary[] }>({ query: '' })
  const search = query.trim()

  useEffect(() => { setOpen(false) }, [location])
  useEffect(() => {
    if (!open || !search) return
    let active = true
    const timer = setTimeout(() => {
      listSongs(search).then(
        (songs) => { if (active) setResult({ query: search, songs: songs.slice(0, 5) }) },
        () => { if (active) setResult({ query: search }) },
      )
    }, 180)
    return () => { active = false; clearTimeout(timer) }
  }, [open, search])

  function submit(event: FormEvent) {
    event.preventDefault()
    setOpen(false)
    navigate(search ? `/library?q=${encodeURIComponent(search)}` : '/library')
  }

  return (
    <header className="dashboard-header">
      <button type="button" onClick={onMenu} className="icon-button mobile-menu" aria-label="Open navigation"><Menu size={21} /></button>
      <form className="global-search" role="search" onSubmit={submit}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}
        onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false) }}>
        <Search size={19} />
        <input type="search" value={query} aria-label="Search songs" aria-controls={open && search ? 'song-suggestions' : undefined}
          onFocus={() => setOpen(true)} onChange={(event) => { setQuery(event.target.value); setOpen(true) }}
          placeholder="Search songs or artists" />
        {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><X size={16} /></button>}
        {open && search && (
          <div className="search-suggestions" id="song-suggestions">
            {result.query !== search ? <p role="status">Searching…</p>
              : !result.songs ? <p role="status">Suggestions are unavailable.</p>
              : result.songs.length === 0 ? <p role="status">No matching songs.</p>
              : result.songs.map((song) => (
                <Link key={song.id} to={`/songs/${song.id}`}>
                  <img src={songArtwork(song)} alt="" />
                  <span><strong>{song.title}</strong><small>{song.artist}</small></span>
                  <ArrowUpRight size={16} />
                </Link>
              ))}
            <button type="submit">View all results <ArrowUpRight size={15} /></button>
          </div>
        )}
      </form>
      <div className="header-actions">
        <button type="button" className="icon-button theme-button" onClick={() => setDarkMode(!darkMode)}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
          {darkMode ? <Sun size={19} /> : <Moon size={19} />}
        </button>
        {currentUser ? (
          <button type="button" className="account-action" onClick={() => void signOut()} aria-label="Log out"><LogOut size={17} /><span>Log out</span></button>
        ) : (
          <Link className="account-action" to="/login" aria-label="Log in"><UserRound size={17} /><span>Log in</span></Link>
        )}
      </div>
    </header>
  )
}
