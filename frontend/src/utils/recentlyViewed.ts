import type { SongSummary } from '../types/song'

const VIEWED_KEY = 'guitarflow:recentlyViewed'
const PLAYED_KEY = 'guitarflow:recentlyPlayed'
const MAX_ITEMS = 6

type RecentSong = Pick<SongSummary, 'id' | 'title' | 'artist' | 'key' | 'difficulty'>

function readRecent(key: string): RecentSong[] {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as RecentSong[]) : []
  } catch {
    return []
  }
}

function recordRecent(key: string, song: RecentSong): void {
  try {
    const existing = readRecent(key).filter((s) => s.id !== song.id)
    const updated = [song, ...existing].slice(0, MAX_ITEMS)
    localStorage.setItem(key, JSON.stringify(updated))
  } catch {
    // localStorage unavailable (private browsing, etc.) - not critical
  }
}

export const getRecentlyViewed = () => readRecent(VIEWED_KEY)
export const getRecentlyPlayed = () => readRecent(PLAYED_KEY)
export const recordRecentlyViewed = (song: RecentSong) => recordRecent(VIEWED_KEY, song)
export const recordRecentlyPlayed = (song: RecentSong) => recordRecent(PLAYED_KEY, song)
