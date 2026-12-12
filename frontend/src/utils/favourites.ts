import type { SongSummary } from '../types/song'

export type SongCardData = Pick<SongSummary, 'id' | 'title' | 'artist' | 'key' | 'difficulty'> & { tags?: string[] }
const key = 'guitarflow:favourites'

function storageKey(uid?: string | null) {
  return uid ? `${key}:${uid}` : key
}

export function getFavourites(uid?: string | null): SongCardData[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey(uid)) ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export function toggleFavourite(song: SongCardData, uid?: string | null): SongCardData[] {
  const current = getFavourites(uid)
  const next = current.some(({ id }) => id === song.id)
    ? current.filter(({ id }) => id !== song.id)
    : [song, ...current]
  try {
    localStorage.setItem(storageKey(uid), JSON.stringify(next))
  } catch {
    return current
  }
  return next
}

const demoFavourites: SongCardData[] = [
  { id: 'song-ilahi', title: 'Ilahi', artist: 'Arijit Singh · Pritam', key: 'A', difficulty: 'beginner', tags: ['demo'] },
  { id: 'song-channa-mereya', title: 'Channa Mereya', artist: 'Arijit Singh', key: 'C', difficulty: 'intermediate', tags: ['demo'] },
  { id: 'song-let-it-be', title: 'Let It Be', artist: 'The Beatles', key: 'C', difficulty: 'beginner', tags: ['demo'] },
  { id: 'song-stand-by-me', title: 'Stand by Me', artist: 'Ben E. King', key: 'A', difficulty: 'beginner', tags: ['demo'] },
  { id: 'song-kabira', title: 'Kabira', artist: 'Pritam · Tochi Raina & Rekha Bhardwaj', key: 'D', difficulty: 'intermediate', tags: ['demo'] },
]

export function seedDemoFavourites(uid: string): void {
  const seedKey = `guitarflow:favourites-seeded:${uid}`
  try {
    if (localStorage.getItem(seedKey)) return
    const existing = getFavourites(uid)
    const existingIds = new Set(existing.map(({ id }) => id))
    localStorage.setItem(storageKey(uid), JSON.stringify([...existing, ...demoFavourites.filter(({ id }) => !existingIds.has(id))]))
    localStorage.setItem(seedKey, 'true')
  } catch {
    // Local storage may be unavailable in a restricted browser context.
  }
}
