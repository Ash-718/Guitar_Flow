import { ArrowRight, Compass, Guitar, LibraryBig, Play, SlidersHorizontal } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CardSkeletons, CatalogState } from '../components/catalog/CatalogStates'
import { SongCard } from '../components/catalog/SongCard'
import { useResource } from '../hooks/useResource'
import { listSongs } from '../services/songService'
import { listVersions } from '../services/versionService'
import { useAuth } from '../contexts/AuthContext'
import type { Difficulty } from '../types/chord'
import { getFavourites, toggleFavourite, type SongCardData } from '../utils/favourites'
import { getRecentlyPlayed, getRecentlyViewed } from '../utils/recentlyViewed'

const difficulties: Difficulty[] = ['beginner', 'intermediate', 'advanced']
const genres = new Set(['acoustic', 'ballad', 'blues', 'bollywood', 'folk', 'hollywood', 'pop', 'rock', 'romantic', 'soul'])
const preferred = ['Morning Light', 'Neon Static Nights', 'Riverside Echoes', 'Slow Burn']

function SongGrid({ songs, favourites, onFavourite, editedSongIds = new Set<string>() }: { songs: SongCardData[]; favourites: SongCardData[]; onFavourite: (song: SongCardData) => void; editedSongIds?: Set<string> }) {
  return <div className="song-grid">{songs.map((song) => (
    <SongCard key={song.id} song={song} favourite={favourites.some(({ id }) => id === song.id)} onFavourite={onFavourite} edited={editedSongIds.has(song.id)} />
  ))}</div>
}

export function Home({ library = false }: { library?: boolean }) {
  const [params] = useSearchParams()
  const { currentUser } = useAuth()
  const uid = currentUser?.uid
  const query = library ? params.get('q')?.trim() ?? '' : ''
  const [difficulty, setDifficulty] = useState<Difficulty>()
  const [genre, setGenre] = useState('')
  const [favourites, setFavourites] = useState(() => getFavourites(uid))
  const [editedSongIds, setEditedSongIds] = useState<Set<string>>(new Set())
  useEffect(() => setFavourites(getFavourites(uid)), [uid])
  const load = useCallback(() => listSongs(), [])
  const { data, error, retry } = useResource(load)
  useEffect(() => {
    if (!uid || !data) {
      setEditedSongIds(new Set())
      return
    }
    let active = true
    Promise.all(data.map(async (song) => {
      try { return (await listVersions(song.id)).length ? song.id : null } catch { return null }
    })).then((ids) => {
      if (!active) return
      setEditedSongIds(new Set(ids.filter((id): id is string => id !== null)))
    })
    return () => { active = false }
  }, [data, uid])
  const genreOptions = [...new Set(data?.flatMap((song) => song.tags.filter((tag) => genres.has(tag))))].sort()
  const activeGenre = genreOptions.includes(genre) ? genre : ''
  const matching = data?.filter((song) => {
    const textMatches = !query || `${song.title} ${song.artist}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())
    return textMatches && (!difficulty || song.difficulty === difficulty) && (!activeGenre || song.tags.includes(activeGenre))
  })
  const featured = [...(matching ?? [])].sort((a, b) => {
    const rank = (title: string) => preferred.includes(title) ? preferred.indexOf(title) : preferred.length
    return rank(a.title) - rank(b.title)
  }).slice(0, 4)
  const recent = getRecentlyPlayed()
  const viewed = getRecentlyViewed()
  const onFavourite = (song: SongCardData) => setFavourites(toggleFavourite(song, uid))

  return (
    <div className="page-content catalog-page">
      {library ? (
        <div className="page-heading"><h1>Song Library</h1><p>{query ? `Search results for “${query}”` : 'Find a song for your next practice session.'}</p></div>
      ) : (
        <section className="discover-hero" aria-labelledby="discover-title">
          <div className="hero-content">
            <div className="hero-label"><Guitar size={16} /> GUITAR PRACTICE</div>
            <h1 id="discover-title">Play songs.<br /><span>Your way.</span></h1>
            <p>Find your next song, make it your own, and play along at your pace.</p>
            <div className="hero-actions">
              <Link className="primary-action" to="/library"><LibraryBig size={17} /> Explore library</Link>
              {featured[0] && <Link className="hero-secondary" to={`/songs/${featured[0].id}/play`}><Play size={16} /> Play a song</Link>}
            </div>
          </div>
        </section>
      )}
      <section className="catalog-section" aria-labelledby="browse-title">
        <div className="section-heading">
          <div><h2 id="browse-title">{library ? 'Browse songs' : 'Featured songs'}</h2>
</div>
          {!library && <Link className="text-action" to="/library">View library <ArrowRight size={16} /></Link>}
        </div>
        <div className="filter-bar">
          <div className="filter-chips" role="group" aria-label="Difficulty">
            <button type="button" aria-pressed={!difficulty} onClick={() => setDifficulty(undefined)}><Compass size={15} /> All levels</button>
            {difficulties.map((level) => <button type="button" key={level} aria-pressed={difficulty === level} onClick={() => setDifficulty(level)}>{level}</button>)}
          </div>
          {genreOptions.length > 0 && <label className="genre-filter">
            <SlidersHorizontal size={16} /><select aria-label="Genre" value={activeGenre} onChange={(event) => setGenre(event.target.value)}>
              <option value="">All genres</option>
              {genreOptions.map((tag) => <option key={tag} value={tag}>{tag.charAt(0).toUpperCase() + tag.slice(1)}</option>)}
            </select>
          </label>}
        </div>
        {error ? <CatalogState title="Couldn’t load songs" retry={retry}>Check your connection and try again.</CatalogState>
          : !matching ? <CardSkeletons />
          : matching.length === 0 ? <CatalogState title="No songs match">Try another search or change your filters.</CatalogState>
          : <SongGrid songs={library ? matching : featured} favourites={favourites} onFavourite={onFavourite} editedSongIds={editedSongIds} />}
      </section>
      {!library && (
        <section className="catalog-section" aria-labelledby="recent-title">
          <div className="section-heading"><div><h2 id="recent-title">Recently played</h2></div>
            <Link className="text-action" to="/recent">View history <ArrowRight size={16} /></Link></div>
          {recent.length ? <SongGrid songs={recent.slice(0, 4)} favourites={favourites} onFavourite={onFavourite} editedSongIds={editedSongIds} />
            : <CatalogState title="Your practice history starts here">Songs appear here when you open Performance mode.</CatalogState>}
        </section>
      )}
      {!library && viewed.length > 0 && <section className="catalog-section"><div className="section-heading"><h2>Recently viewed</h2></div>
        <SongGrid songs={viewed.slice(0, 4)} favourites={favourites} onFavourite={onFavourite} editedSongIds={editedSongIds} /></section>}
    </div>
  )
}

export function PersonalSongs({ favourites = false }: { favourites?: boolean }) {
  const { currentUser } = useAuth()
  const uid = currentUser?.uid
  const [saved, setSaved] = useState(() => getFavourites(uid))
  useEffect(() => setSaved(getFavourites(uid)), [uid])
  const songs = favourites ? saved : getRecentlyPlayed()
  return (
    <div className="page-content">
      <div className="page-heading"><h1>{favourites ? 'Favourites' : 'Recently Played'}</h1></div>
      {songs.length > 0 ? <SongGrid songs={songs} favourites={saved} onFavourite={(song) => setSaved(toggleFavourite(song, uid))} />
        : <CatalogState title={favourites ? 'No favourites yet' : 'No songs played yet'}>
          <p>{favourites ? 'Use the heart on a song card to keep it here.' : 'Start a song in Performance mode to add it to your history.'}</p>
          <Link className="secondary-action mt-4" to="/library">Browse songs <ArrowRight size={16} /></Link>
        </CatalogState>}
    </div>
  )
}
