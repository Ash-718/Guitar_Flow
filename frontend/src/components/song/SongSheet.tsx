import type { Song } from '../../types/song'
import { BracketChordSheet } from './BracketChordSheet'
import { SectionBlock } from './SectionBlock'

type ChordClick = (sectionIndex: number, lineIndex: number, chordIndex: number, chord: string) => void

export function SongSheet({ song, onChordClick }: { song: Song; onChordClick?: ChordClick }) {
  function handleBracketChord(chord: string, line: number, occurrence: number) {
    onChordClick?.(0, line, occurrence, chord)
  }

  return (
    <div className="chordsheet sheet-content">
      {song.content ? <BracketChordSheet content={song.content} onChordClick={onChordClick && handleBracketChord} /> : (
        (song.sections ?? []).map((section, index) => (
          <SectionBlock key={index} section={section} sectionIndex={index} onChordClick={onChordClick} />
        ))
      )}
    </div>
  )
}
