import { useMemo } from 'react'
import { parseBracketContent } from '../../utils/bracketParser'

interface Props {
  content: string
  transposedChordsMap?: Map<string, string>
  onChordClick?: (chord: string, line: number, occurrence: number) => void
}

/**
 * Renders songs formatted with [Am] bracket syntax.
 * Uses inline-flex columns so each chord is locked directly above its lyric fragment.
 */
export function BracketChordSheet({ content, transposedChordsMap, onChordClick }: Props) {
  const parsed = useMemo(() => parseBracketContent(content), [content])

  return (
    <div className="flex flex-col gap-1">
      {parsed.lines.map((line, lineIdx) => {
        if (line.isSectionHeader) {
          return (
            <h3
              key={`header-${lineIdx}`}
              className="mt-5 mb-1 text-xs font-bold uppercase tracking-widest"
              style={{ color: 'var(--text-muted)' }}
            >
              {line.sectionName}
            </h3>
          )
        }

        if (line.segments.length === 0) {
          return <div key={`spacer-${lineIdx}`} className="h-3" />
        }

        return (
          <div key={`line-${lineIdx}`} className="flex items-end my-0.5 leading-tight">
            {line.segments.map((segment, segIdx) => {
              const chordText = segment.chord
                ? transposedChordsMap?.get(segment.chord) ?? segment.chord
                : null

              return (
                <span
                  key={`seg-${lineIdx}-${segIdx}`}
                  className="inline-flex flex-col items-start leading-tight"
                >
                  <span
                    className="text-xs font-bold select-none pr-1 min-h-[1rem]"
                    style={{ color: 'var(--accent)' }}
                  >
                    {chordText ? (
                      onChordClick ? (
                        <button
                          type="button"
                          onClick={() => onChordClick(chordText, lineIdx, line.segments.slice(0, segIdx).filter((item) => item.chord).length)}
                          className="border-0 bg-transparent p-0 font-bold hover:underline cursor-pointer"
                          style={{ color: 'var(--accent)' }}
                        >
                          {chordText}
                        </button>
                      ) : (
                        chordText
                      )
                    ) : (
                      '\u00A0'
                    )}
                  </span>
                  <span
                    className="whitespace-pre"
                    style={{ color: 'var(--text)' }}
                  >
                    {segment.lyric || '\u00A0'}
                  </span>
                </span>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
