import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CardSkeletons, CatalogState } from '../components/catalog/CatalogStates'
import { useAuth } from '../contexts/AuthContext'
import { useResource } from '../hooks/useResource'
import { listSongs } from '../services/songService'
import { listVersions } from '../services/versionService'

async function loadArrangements() {
  const songs = await listSongs()
  return (await Promise.all(songs.map(async (song) =>
    (await listVersions(song.id)).map((version) => ({ song, version })),
  ))).flat()
}

function Arrangements() {
  const { data, error, retry } = useResource(loadArrangements)
  if (error) return <CatalogState title="Couldn’t load arrangements" retry={retry}>Check your connection and try again.</CatalogState>
  if (!data) return <CardSkeletons />
  if (!data.length) return <CatalogState title="No saved arrangements yet">Customize a song and save it to see it here.</CatalogState>
  return <div className="arrangement-list">{data.map(({ song, version }) => (
    <Link className="arrangement-row" key={version.id} to={`/songs/${song.id}?version=${encodeURIComponent(version.id)}`}>
      <span><strong>{version.name}</strong><small>{song.title} · {song.artist}</small></span><ArrowRight size={19} />
    </Link>
  ))}</div>
}

export function SavedSongs() {
  const { currentUser } = useAuth()
  return (
    <div className="page-content">
      <div className="page-heading"><h1>My Arrangements</h1><p>Return to the versions you’ve saved.</p></div>
      {currentUser ? <Arrangements key={currentUser.uid} /> : (
        <CatalogState title="Log in to see your arrangements"><Link className="primary-action" to="/login">Log in <ArrowRight size={16} /></Link></CatalogState>
      )}
    </div>
  )
}
