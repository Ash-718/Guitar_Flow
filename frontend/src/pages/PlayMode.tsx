import { ArrowLeft, Gauge, Maximize, Minimize, Pause, Play, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { CardSkeletons, CatalogState } from '../components/catalog/CatalogStates'
import { ProgressBar } from '../components/playmode/ProgressBar'
import { SpeedControl } from '../components/playmode/SpeedControl'
import { SongSheet } from '../components/song/SongSheet'
import { usePreferences } from '../contexts/PreferencesContext'
import { useAutoScroll } from '../hooks/useAutoScroll'
import { useResource } from '../hooks/useResource'
import { getSong } from '../services/songService'
import type { Song } from '../types/song'
import { recordRecentlyPlayed } from '../utils/recentlyViewed'

export function PlayMode() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const back = id ? `/songs/${id}` : '/library'
  const sessionSong = (location.state as { song?: Song } | null)?.song
  const load = useCallback(() => sessionSong?.id === id && sessionSong
    ? Promise.resolve(sessionSong)
    : getSong(id ?? ''), [id, sessionSong])
  const { data: song, error, retry } = useResource(load)
  const { scrollSpeed, setScrollSpeed } = usePreferences()
  const [isPlaying, setIsPlaying] = useState(true)
  const [fullscreen, setFullscreen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const { progress, restart } = useAutoScroll(containerRef, scrollSpeed, isPlaying, Boolean(song))

  useEffect(() => { if (song) recordRecentlyPlayed(song) }, [song])
  useEffect(() => { if (progress >= 1) setIsPlaying(false) }, [progress])
  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === stageRef.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  const handleRestart = useCallback(() => {
    restart()
    setIsPlaying(true)
  }, [restart])

  const togglePlayback = useCallback(() => {
    if (progress >= 1) handleRestart()
    else setIsPlaying((playing) => !playing)
  }, [progress, handleRestart])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !fullscreen) navigate(back)
      if (event.target instanceof HTMLElement && event.target.closest('button, a, input, select, textarea, [contenteditable]')) return
      if (event.key === ' ') {
        event.preventDefault()
        togglePlayback()
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault()
        setScrollSpeed(Math.min(150, Math.max(10, scrollSpeed + (event.key === 'ArrowUp' ? 5 : -5))))
      } else if (event.key.toLowerCase() === 'r') {
        handleRestart()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [back, fullscreen, handleRestart, navigate, scrollSpeed, setScrollSpeed, togglePlayback])

  async function toggleFullscreen() {
    setFullscreenError(false)
    try {
      if (fullscreen) await document.exitFullscreen()
      else await stageRef.current?.requestFullscreen()
    } catch {
      setFullscreenError(true)
    }
  }

  return (
    <div className="performance-stage" ref={stageRef}>
      <header className="stage-header">
        <Link to={back} className="icon-button" aria-label="Exit performance mode"><ArrowLeft size={21} /></Link>
        <div className="stage-title">
          <strong>{song?.title ?? 'Performance mode'}</strong>
          {song && <small>{song.artist} · {song.key} · {song.bpm} BPM{song.capo > 0 ? ` · Capo ${song.capo}` : ''}</small>}
        </div>
        {document.fullscreenEnabled && <button type="button" className="icon-button" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? 'Exit full screen' : 'Enter full screen'}>
          {fullscreen ? <Minimize size={21} /> : <Maximize size={21} />}
        </button>}
      </header>
      {fullscreenError && <p className="workspace-error" role="alert">The browser couldn’t enter full screen.</p>}
      {error ? <div className="page-content"><CatalogState title="Couldn’t load the song" retry={retry}>Check your connection and try again.</CatalogState></div>
        : !song ? <div className="page-content"><CardSkeletons /></div>
        : <>
          <div className="stage-sheet" ref={containerRef} tabIndex={0} aria-label="Scrollable performance chord sheet">
            <SongSheet song={song} />
          </div>
          <footer className="stage-footer">
            <ProgressBar progress={progress} />
            <div className="stage-controls">
              <button type="button" className="icon-button" onClick={handleRestart} aria-label="Restart"><RotateCcw size={21} /></button>
              <button type="button" className="stage-play" onClick={togglePlayback} aria-label={isPlaying ? 'Pause' : 'Play'}>
                {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
              </button>
              <div className="stage-speed"><Gauge size={19} /><SpeedControl speed={scrollSpeed} onChange={setScrollSpeed} /></div>
            </div>
          </footer>
        </>}
    </div>
  )
}
