import { Search } from 'lucide-react'
import { useState } from 'react'
import { CardSkeletons, CatalogState } from '../components/catalog/CatalogStates'
import { ChordDiagram } from '../components/chords/ChordDiagram'
import { ChordDiagramPopup } from '../components/chords/ChordDiagramPopup'
import { useResource } from '../hooks/useResource'
import { listChords } from '../services/chordService'
import type { ChordLibraryEntry } from '../types/chord'

export function ChordLibrary() {
  const { data, error, retry } = useResource(listChords)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<ChordLibraryEntry>()
  const chords = data?.filter((chord) => chord.name.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <div className="page-content">
      <div className="page-heading"><h1>Chord Library</h1><p>Look up guitar shapes, finger positions, and barre chords.</p></div>
      <label className="field-search"><Search size={18} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a chord" aria-label="Find a chord" /></label>
      {error ? <CatalogState title="Couldn’t load chords" retry={retry}>Check your connection and try again.</CatalogState>
        : !chords ? <CardSkeletons />
        : !chords.length ? <CatalogState title="No matching chords">Try a different chord name.</CatalogState>
        : <div className="chord-library-grid">{chords.map((chord) => (
          <button type="button" className="diagram-card" key={chord.name} onClick={() => setSelected(chord)}>
            <strong>{chord.name}</strong>{chord.diagram ? <ChordDiagram name={chord.name} diagram={chord.diagram} /> : <small>Shape unavailable</small>}
          </button>
        ))}</div>}
      {selected && <ChordDiagramPopup chordName={selected.name} entry={selected} onClose={() => setSelected(undefined)} />}
    </div>
  )
}
