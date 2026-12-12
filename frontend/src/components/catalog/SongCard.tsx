import { Heart, PencilLine, Play } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import type { SongCardData } from '../../utils/favourites'

import { songArtwork } from '../../utils/songArtwork'

export function SongCard({ song, favourite, onFavourite, edited = false }: {
  song: SongCardData
  favourite: boolean
  onFavourite: (song: SongCardData) => void
  edited?: boolean
}) {
  const reduceMotion = useReducedMotion()
  const path = `/songs/${song.id}`
  return (
    <motion.article className="song-card" whileHover={reduceMotion ? undefined : { y: -3 }} transition={{ duration: 0.16 }}>
      <div className="song-cover">
        <Link to={path} aria-label={`Open ${song.title}`}>
          <img src={songArtwork(song)} alt="" loading="lazy" />
        </Link>
        <button className="cover-heart" type="button" aria-label={`${favourite ? 'Remove' : 'Add'} ${song.title} ${favourite ? 'from' : 'to'} favourites`} aria-pressed={favourite} onClick={() => onFavourite(song)}>
          <Heart size={17} fill={favourite ? 'currentColor' : 'none'} />
        </button>
        <Link className="cover-play" to={`${path}/play`} aria-label={`Play ${song.title}`}><Play size={17} fill="currentColor" /></Link>
      </div>
      <div className="song-card-body">
        <h3><Link to={path}>{song.title}</Link></h3>
        <p>{song.artist}</p>
        <div className="song-card-meta">
          <span className="key-tag">{song.key}</span>
          <span className={`difficulty-tag ${song.difficulty}`}><i />{song.difficulty}</span>
          {song.tags?.includes('demo') && <span className="demo-arrangement-tag">Demo arrangement</span>}
          {edited && <span className="edited-song-tag" title="You have a saved version of this song"><PencilLine size={11} /> My version</span>}
        </div>
      </div>
    </motion.article>
  )
}
