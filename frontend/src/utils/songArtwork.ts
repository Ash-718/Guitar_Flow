import type { SongCardData } from './favourites'

const featuredCovers: Record<string, number> = {
  'song-morning-light': 0,
  'song-neon-static-nights': 1,
  'song-riverside-echoes': 2,
  'song-slow-burn': 3,
}

export function songArtwork(song: SongCardData) {
  const index = featuredCovers[song.id] ??
    Array.from(song.title).reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 4
  return `/artwork/cover-${index}.webp`
}
