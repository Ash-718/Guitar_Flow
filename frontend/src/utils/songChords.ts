import type { Song } from '../types/song'
import { parseBracketContent } from './bracketParser'

export function getDistinctChords(song: Song): string[] {
  // If song has bracket syntax content, extract chords from content
  if (song.content) {
    return parseBracketContent(song.content).distinctChords
  }

  const seen = new Set<string>()
  const ordered: string[] = []
  for (const section of song.sections || []) {
    for (const line of section.lines) {
      for (const c of line.chords) {
        if (!seen.has(c.chord)) {
          seen.add(c.chord)
          ordered.push(c.chord)
        }
      }
    }
  }
  return ordered
}
