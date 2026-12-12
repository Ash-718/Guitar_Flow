import { AudioLines, Guitar } from 'lucide-react'
import { ChordDiagram } from '../chords/ChordDiagram'
import { Metronome } from '../metronome/Metronome'
import type { ChordLibraryEntry } from '../../types/chord'
import type { Song } from '../../types/song'
import { StrummingPatternView } from './StrummingPatternView'

export function WorkspaceChords({ song, chords, library, onChordClick, showMetronome, toggleMetronome }: {
  song: Song
  chords: string[]
  library: ChordLibraryEntry[]
  onChordClick: (chord: string) => void
  showMetronome: boolean
  toggleMetronome: () => void
}) {
  return (
    <aside className="workspace-aside">
      <section className="workspace-panel">
        <h2><Guitar size={19} /> Chord shapes</h2>
        {chords.length ? (
          <div className="workspace-diagrams">
            {chords.map((name) => {
              const diagram = library.find((entry) => entry.name === name)?.diagram
              return (
                <button type="button" key={name} className="diagram-card" onClick={() => onChordClick(name)}>
                  <strong>{name}</strong>
                  {diagram ? <ChordDiagram name={name} diagram={diagram} /> : <small>View shape</small>}
                </button>
              )
            })}
          </div>
        ) : <p>No chords in this arrangement.</p>}
      </section>
      <section className="workspace-panel">
        <h2><AudioLines size={19} /> Rhythm</h2>
        <StrummingPatternView pattern={song.strumming_pattern.pattern} bpm={song.strumming_pattern.bpm} />
        <button type="button" className="secondary-action mt-4" aria-expanded={showMetronome} onClick={toggleMetronome}>
          {showMetronome ? 'Hide metronome' : 'Open metronome'}
        </button>
        {showMetronome && <div className="mt-4"><Metronome initialBpm={song.bpm} /></div>}
      </section>
    </aside>
  )
}
