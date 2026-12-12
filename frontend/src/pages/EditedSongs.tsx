import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CatalogState, CardSkeletons } from '../components/catalog/CatalogStates'
import { SongCard } from '../components/catalog/SongCard'
import { useAuth } from '../contexts/AuthContext'
import { useResource } from '../hooks/useResource'
import { listSongs } from '../services/songService'
import { listVersions } from '../services/versionService'
import { getFavourites, toggleFavourite } from '../utils/favourites'
import type { SongCardData } from '../utils/favourites'

async function loadEditedSongs(): Promise<SongCardData[]> {
  const songs = await listSongs()
  const results = await Promise.all(songs.map(async (song) => ({
    song,
    versions: await listVersions(song.id),
  })))
  return results.filter(({ versions }) => versions.length > 0).map(({ song }) => song)
}

function EditedSongList({ uid }: { uid: string }) {
  const load = useCallback(() => loadEditedSongs(), [uid])
  const { data, error, retry } = useResource(load)
  const [favourites, setFavourites] = useState(() => getFavourites(uid))
  useEffect(() => setFavourites(getFavourites(uid)), [uid])

  if (error) return <CatalogState title="Couldn’t load edited songs" retry={retry}>Check your connection and try again.</CatalogState>
  if (!data) return <CardSkeletons />
  if (!data.length) return <CatalogState title="No edited songs yet">Save a personal arrangement from any song to see it here.</CatalogState>

  return <div className="song-grid">{data.map((song) => (
    <SongCard key={song.id} song={song} favourite={favourites.some((item) => item.id === song.id)} edited
      onFavourite={(item) => setFavourites(toggleFavourite(item, uid))} />
  ))}</div>
}

export function EditedSongs() {
  const { currentUser } = useAuth()
  return <div className="page-content">
    <div className="page-heading"><h1>Edited Songs</h1><p>Browse songs with your saved chord, key, or capo changes.</p></div>
    {currentUser ? <EditedSongList key={currentUser.uid} uid={currentUser.uid} /> : (
      <CatalogState title="Log in to see your edited songs">
        <Link className="primary-action" to="/login">Log in</Link>
      </CatalogState>
    )}
  </div>
}
