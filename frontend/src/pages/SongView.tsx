import { ArrowLeft, Bookmark, Check, ChevronsDown, Headphones, Heart, Maximize, Pause, Pencil, SlidersHorizontal, Sparkles } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { isAxiosError } from 'axios'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ChordDiagramPopup } from '../components/chords/ChordDiagramPopup'
import { ChordEditor } from '../components/chords/ChordEditor'
import { SimplifyPreview, type SimplifyDiffEntry } from '../components/chords/SimplifyPreview'
import { CapoControl } from '../components/song/CapoControl'
import { TransposeControl } from '../components/song/TransposeControl'
import { Button } from '../components/ui/Button'
import { CardSkeletons, CatalogState } from '../components/catalog/CatalogStates'
import { songArtwork } from '../utils/songArtwork'
import { SongSheet } from '../components/song/SongSheet'
import { WorkspaceChords } from '../components/song/WorkspaceChords'
import { usePreferences } from '../contexts/PreferencesContext'
import { useAutoScroll } from '../hooks/useAutoScroll'
import { getFavourites, toggleFavourite } from '../utils/favourites'
import { useAuth } from '../contexts/AuthContext'
import { listChords } from '../services/chordService'
import { getSong } from '../services/songService'
import { simplifyChords, transposeChords } from '../services/theoryService'
import { createVersion, listVersions, updateVersion } from '../services/versionService'
import type { ChordLibraryEntry } from '../types/chord'
import type { Song } from '../types/song'
import {
  applyChordOverrides,
  overrideKey,
  overridesListToMap,
  overridesMapToList,
} from '../utils/applyChordOverrides'
import { flattenChordStrings, getChordOccurrences, reconstructWithChords } from '../utils/flattenChords'
import { recordRecentlyViewed } from '../utils/recentlyViewed'
import { isChord } from '../utils/bracketParser'
import { getDistinctChords } from '../utils/songChords'

type Tab = 'original' | 'mine'

interface EditingTarget {
  sectionIndex: number
  lineIndex: number
  chordIndex: number
  currentChord: string
}

interface PendingSimplification {
  diff: SimplifyDiffEntry[]
  overrides: { key: string; chord: string }[]
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export function SongView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const requestedVersion = params.get('version')
  const reducedMotion = useReducedMotion()
  const { scrollSpeed } = usePreferences()
  const [attempt, setAttempt] = useState(0)
  const [actionError, setActionError] = useState('')
  const [autoScroll, setAutoScroll] = useState(false)
  const sheetRef = useRef<HTMLDivElement>(null)
  const { currentUser } = useAuth()
  const [favourites, setFavourites] = useState(() => getFavourites(currentUser?.uid))
  useEffect(() => setFavourites(getFavourites(currentUser?.uid)), [currentUser?.uid])
  const [song, setSong] = useState<Song | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [existingVersionId, setExistingVersionId] = useState<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')

  const [tab, setTab] = useState<Tab>('original')
  const [editMode, setEditMode] = useState(false)
  const [chordOverrides, setChordOverrides] = useState<Map<string, string>>(new Map())
  const [editingTarget, setEditingTarget] = useState<EditingTarget | null>(null)

  const [showTranspose, setShowTranspose] = useState(false)
  const [transposeSemitones, setTransposeSemitones] = useState(0)
  const [capoSetting, setCapoSetting] = useState(0)
  const [shapesSong, setShapesSong] = useState<Song | null>(null)
  const [transposedKey, setTransposedKey] = useState<string | null>(null)

  const [pendingSimplify, setPendingSimplify] = useState<PendingSimplification | null>(null)
  const [showMetronome, setShowMetronome] = useState(false)

  const [chordLibrary, setChordLibrary] = useState<ChordLibraryEntry[]>([])
  const [viewingDiagramFor, setViewingDiagramFor] = useState<string | null>(null)

  useEffect(() => {
    listChords().then(setChordLibrary).catch(() => {})
  }, [])

  useEffect(() => {
    if (!id) return
    let active = true
    setAutoScroll(false)
    setActionError('')
    setSong(null)
    setError(null)
    setTab('original')
    setEditMode(false)
    setChordOverrides(new Map())
    setShowTranspose(false)
    setViewingDiagramFor(null)
    setEditingTarget(null)
    setTransposeSemitones(0)
    setShapesSong(null)
    setTransposedKey(null)
    setPendingSimplify(null)
    setExistingVersionId(null)
    setSaveStatus('idle')
    setShowMetronome(false)
    getSong(id)
      .then((s) => {
        if (!active) return
        setSong(s)
        setCapoSetting(s.capo)
        recordRecentlyViewed({ id: s.id, title: s.title, artist: s.artist, key: s.key, difficulty: s.difficulty })
      })
      .catch((cause: unknown) => {
        if (active) setError(isAxiosError(cause) && cause.response?.status === 404 ? 'Song not found' : 'Couldn’t load the song')
      })
    return () => { active = false }
  }, [id, attempt])

  // Resume the guitarist's saved customization for this song, if any - MVP
  // scope is one "My Version" per user per song (matching the product spec's
  // Original/My Version example), so further saves update it in place.
  useEffect(() => {
    if (!song || !currentUser) return
    let cancelled = false
    listVersions(song.id).then((versions) => {
      if (cancelled || versions.length === 0) return
      const existing = versions.find((version) => version.id === requestedVersion) ?? versions[0]
      setExistingVersionId(existing.id)
      setTransposeSemitones(existing.transpose_semitones)
      setCapoSetting(existing.capo_override ?? song.capo)
      setChordOverrides(overridesListToMap(existing.chord_overrides))
      setTab('mine')
    }).catch(() => {
      if (!cancelled) setActionError('Couldn’t load your saved arrangement.')
    })
    return () => {
      cancelled = true
    }
  }, [song, currentUser, requestedVersion])

  const myVersionBeforeTranspose = useMemo(
    () => (song ? applyChordOverrides(song, chordOverrides) : null),
    [song, chordOverrides],
  )

  // A capo swap and an explicit transpose are musically different: transposing
  // changes the song's actual (concert) key, while switching capo just picks
  // a different chord shape for the *same* sounding pitch. Both shift the
  // guitar-chord shapes shown, but only the transpose amount shifts the
  // concert key display.
  const capoDelta = song ? song.capo - capoSetting : 0
  const totalShapeShift = transposeSemitones + capoDelta

  // Transposition is computed by the backend (single source of truth for the
  // music theory), so it's applied as an effect rather than a sync memo.
  useEffect(() => {
    if (!myVersionBeforeTranspose) return
    if (totalShapeShift === 0) {
      setShapesSong(myVersionBeforeTranspose)
      return
    }
    let cancelled = false
    const flat = flattenChordStrings(myVersionBeforeTranspose)
    transposeChords(flat, totalShapeShift).then((newChords) => {
      if (cancelled) return
      setShapesSong(reconstructWithChords(myVersionBeforeTranspose, newChords))
    }).catch(() => { if (!cancelled) setActionError('Couldn’t transpose the chord shapes.') })
    return () => {
      cancelled = true
    }
  }, [myVersionBeforeTranspose, totalShapeShift])

  useEffect(() => {
    if (!song) return
    if (transposeSemitones === 0) {
      setTransposedKey(song.key)
      return
    }
    let cancelled = false
    transposeChords([song.key], transposeSemitones).then(([newKey]) => {
      if (!cancelled) setTransposedKey(newKey)
    }).catch(() => { if (!cancelled) setActionError('Couldn’t transpose the song key.') })
    return () => {
      cancelled = true
    }
  }, [song, transposeSemitones])

  const myVersion = useMemo(
    () => (shapesSong ? { ...shapesSong, key: transposedKey ?? shapesSong.key } : null),
    [shapesSong, transposedKey],
  )
  const displayedSong = tab === 'mine' ? myVersion : song
  const { progress, restart } = useAutoScroll(sheetRef, scrollSpeed, autoScroll, Boolean(displayedSong))
  useEffect(() => {
    if (progress >= 1) setAutoScroll(false)
  }, [progress])

  function handleEditClick() {
    setEditMode((prev) => !prev)
    setTab('mine')
  }

  function handleTransposeClick() {
    setShowTranspose((prev) => !prev)
    setTab('mine')
  }

  function handleChordClick(sectionIndex: number, lineIndex: number, chordIndex: number, chord: string) {
    if (editMode && tab === 'mine') {
      setEditingTarget({ sectionIndex, lineIndex, chordIndex, currentChord: chord })
    } else {
      setViewingDiagramFor(chord)
    }
  }

  // Overrides are stored against the untransposed, capo-0 song (so
  // re-transposing or switching capo later shifts a manual substitution too,
  // same as any other chord). A chord picked in the UI was chosen in the
  // *current* shape view - so its untransposed equivalent is what actually
  // gets stored.
  async function toUntransposedChords(chords: string[]): Promise<string[]> {
    if (totalShapeShift === 0) return chords
    return transposeChords(chords, -totalShapeShift)
  }

  async function handleChordSelected(newChord: string) {
    if (!editingTarget) return
    const key = overrideKey(editingTarget.sectionIndex, editingTarget.lineIndex, editingTarget.chordIndex)
    const [storedChord] = await toUntransposedChords([newChord])

    setChordOverrides((prev) => {
      const next = new Map(prev)
      next.set(key, storedChord)
      return next
    })
    setTab('mine')
    setEditingTarget(null)
  }

  async function handleSimplifyClick() {
    if (!myVersion) return
    setTab('mine')

    const occurrences = getChordOccurrences(myVersion)
    const suggestions = await simplifyChords(occurrences.map((o) => o.chord))

    const changed = occurrences
      .map((occurrence, i) => ({ occurrence, simplified: suggestions[i]?.simplified ?? null }))
      .filter((entry): entry is { occurrence: typeof occurrences[number]; simplified: string } =>
        Boolean(entry.simplified && entry.simplified !== entry.occurrence.chord),
      )

    const diffMap = new Map<string, SimplifyDiffEntry>()
    for (const { occurrence, simplified } of changed) {
      diffMap.set(`${occurrence.chord}->${simplified}`, { from: occurrence.chord, to: simplified })
    }

    const untransposedValues = await toUntransposedChords(changed.map((c) => c.simplified))
    const overrides = changed.map(({ occurrence }, i) => ({
      key: overrideKey(occurrence.sectionIndex, occurrence.lineIndex, occurrence.chordIndex),
      chord: untransposedValues[i],
    }))

    setPendingSimplify({ diff: [...diffMap.values()], overrides })
  }

  function handleAcceptSimplify() {
    if (!pendingSimplify) return
    setChordOverrides((prev) => {
      const next = new Map(prev)
      for (const { key, chord } of pendingSimplify.overrides) {
        next.set(key, chord)
      }
      return next
    })
    setPendingSimplify(null)
  }

  function handleRejectSimplify() {
    setPendingSimplify(null)
  }

  async function handleSaveClick() {
    if (!song) return
    if (!currentUser) {
      navigate('/login')
      return
    }

    setSaveStatus('saving')
    const payload = {
      name: 'My Version',
      transpose_semitones: transposeSemitones,
      capo_override: capoSetting !== song.capo ? capoSetting : null,
      chord_overrides: overridesMapToList(chordOverrides),
    }

    try {
      if (existingVersionId) {
        await updateVersion(existingVersionId, payload)
      } else {
        const created = await createVersion(song.id, payload)
        setExistingVersionId(created.id)
      }
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 2500)
    } catch {
      setSaveStatus('error')
    }
  }

  if (error) return <div className="page-content"><CatalogState title={error} retry={() => setAttempt((value) => value + 1)}>
    <Link className="text-action" to="/library">Back to library</Link>
  </CatalogState></div>
  if (!song || !displayedSong) return <div className="page-content"><CardSkeletons /></div>

  const distinctChords = getDistinctChords(displayedSong)
  const hasEdits = chordOverrides.size > 0 || transposeSemitones !== 0 || capoSetting !== song.capo
  const favourite = favourites.some((item) => item.id === song.id)

  return (
    <motion.div className="page-content performance-workspace"
      initial={reducedMotion ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
      <Link to="/library" className="text-action workspace-back"><ArrowLeft size={17} /> Song library</Link>
      <header className="workspace-hero">
        <img src={songArtwork(song)} alt="" />
        <div className="workspace-title">
          <span className="workspace-kicker"><Headphones size={15} /> SONG WORKSPACE</span>
          <h1>{song.title}</h1>
          <p>{song.artist}</p>
          <div className="workspace-meta">
            <span>Key <strong>{displayedSong.key}</strong></span>
            <span><strong>{song.bpm}</strong> BPM</span>
            <span className={`difficulty-tag ${song.difficulty}`}><i />{song.difficulty}</span>
            {song.tags.includes('demo') && <span className="demo-arrangement-tag">Demo arrangement</span>}
          </div>
        </div>
        <button type="button" className="icon-button workspace-heart" aria-label={favourite ? 'Remove from favourites' : 'Add to favourites'}
          aria-pressed={favourite} onClick={() => setFavourites(toggleFavourite(song, currentUser?.uid))}>
          <Heart size={23} fill={favourite ? 'currentColor' : 'none'} />
        </button>
      </header>

      <div className="workspace-toolbar" aria-label="Arrangement controls">
        <Button className="tool-button" variant="primary"
          onClick={() => navigate(`/songs/${song.id}/play`, { state: { song: { ...displayedSong, capo: tab === 'mine' ? capoSetting : song.capo } } })}>
          <Maximize size={16} /> Performance mode
        </Button>
        <Button className="tool-button" aria-pressed={autoScroll}
          onClick={() => { if (progress >= 1) restart(); setAutoScroll(!autoScroll) }}>
          {autoScroll ? <Pause size={16} /> : <ChevronsDown size={16} />}{autoScroll ? 'Pause scroll' : 'Auto-scroll'}
        </Button>
        <Button className="tool-button" aria-expanded={showTranspose} onClick={handleTransposeClick}>
          <SlidersHorizontal size={16} /> Transpose
        </Button>
        <div className="capo-tool"><CapoControl capo={tab === 'mine' ? capoSetting : song.capo} onChange={(value) => { setCapoSetting(value); setTab('mine') }} /></div>
        <Button className="tool-button" onClick={() => {
          setActionError('')
          void handleSimplifyClick().catch(() => setActionError('Couldn’t simplify the chords. Try again.'))
        }}><Sparkles size={16} /> Simplify</Button>
        <Button className="tool-button" variant={editMode && tab === 'mine' ? 'primary' : 'secondary'} aria-pressed={editMode && tab === 'mine'} onClick={handleEditClick}>
          <Pencil size={16} />{editMode && tab === 'mine' ? 'Done editing' : 'Edit'}
        </Button>
        <Button className="tool-button" onClick={handleSaveClick} disabled={!hasEdits || saveStatus === 'saving'}
          title={!hasEdits ? 'Make an edit first' : !currentUser ? 'Log in to save your version' : undefined}>
          {saveStatus === 'saved' ? <Check size={16} /> : <Bookmark size={16} />}
          {saveStatus === 'saving' ? 'Saving…' : saveStatus === 'saved' ? 'Saved' : 'Save'}
        </Button>
      </div>
      {showTranspose && myVersion && <TransposeControl semitones={transposeSemitones} displayKey={myVersion.key} onChange={setTransposeSemitones} />}
      {(actionError || saveStatus === 'error') && <p role="alert" className="workspace-error">{actionError || 'Couldn’t save the arrangement. Try again.'}</p>}

      <div className="workspace-grid">
        <section className="workspace-panel workspace-sheet">
          <div className="sheet-header">
            <div><h2>Chord sheet</h2><p>{editMode && tab === 'mine' ? 'Select a chord to edit it.' : 'Select a chord to see its fingering.'}</p></div>
            <div className="version-switch" role="group" aria-label="Arrangement">
              <button type="button" aria-pressed={tab === 'original'} onClick={() => setTab('original')}>Original</button>
              <button type="button" aria-pressed={tab === 'mine'} onClick={() => setTab('mine')}>My Version</button>
            </div>
          </div>
          <div className="sheet-scroll" ref={sheetRef} tabIndex={0} aria-label="Scrollable chord sheet">
            <SongSheet song={displayedSong} onChordClick={handleChordClick} />
          </div>
        </section>
        <WorkspaceChords song={song} chords={distinctChords} library={chordLibrary} onChordClick={setViewingDiagramFor}
          showMetronome={showMetronome} toggleMetronome={() => setShowMetronome(!showMetronome)} />
      </div>

      {editingTarget && (
        <ChordEditor
          currentChord={editingTarget.currentChord}
          validateChord={displayedSong.content ? isChord : undefined}
          onSelect={(chord) => { void handleChordSelected(chord).catch(() => setActionError('Couldn’t change the chord. Try again.')) }}
          onClose={() => setEditingTarget(null)}
        />
      )}

      {pendingSimplify && (
        <SimplifyPreview
          diff={pendingSimplify.diff}
          onAccept={handleAcceptSimplify}
          onReject={handleRejectSimplify}
        />
      )}

      {viewingDiagramFor && (
        <ChordDiagramPopup
          chordName={viewingDiagramFor}
          entry={chordLibrary.find((c) => c.name === viewingDiagramFor)}
          onClose={() => setViewingDiagramFor(null)}
        />
      )}
    </motion.div>
  )
}
