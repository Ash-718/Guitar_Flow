/**
 * Strict regex for guitar chord symbols.
 * Decomposes as: <root><accidental><suffix>[/<bass_root><bass_accidental>]
 * Matches standard guitar chords (e.g. "Am", "C", "G#m7", "C/E", "Dsus4", "Bb").
 * Rejects non-chord words like "Chorus", "Verse 1", "Bridge", "Intro".
 */
export const STRICT_CHORD_REGEX =
  /^[A-G](#|b)?(m|min|maj|dim|aug|sus|sus2|sus4|add2|add4|add9|m6|maj7|m7|maj9|m9|m11|dim7|m7b5|7|9|11|13|5|6)?(?:\/[A-G](#|b)?)?$/

export interface BracketSegment {
  chord?: string
  lyric: string
}

export interface BracketLine {
  isSectionHeader?: boolean
  sectionName?: string
  segments: BracketSegment[]
}

export interface ParsedBracketSong {
  lines: BracketLine[]
  distinctChords: string[]
}

/**
 * Checks whether a bracket inner string is a valid chord symbol.
 */
export function isChord(symbol: string): boolean {
  return STRICT_CHORD_REGEX.test(symbol.trim())
}

/**
 * Parses bracket-syntax song content into structured lines and segments.
 *
 * Example input:
 *   [Verse 1]
 *   [Am]Walk down by the [C]river side
 *
 * Each line contains segments where each segment binds an optional chord
 * directly over a lyric fragment, perfect for inline-flex rendering.
 */
export function parseBracketContent(content: string): ParsedBracketSong {
  const rawLines = content.split(/\r?\n/)
  const parsedLines: BracketLine[] = []
  const distinctChordsSet = new Set<string>()
  const distinctChords: string[] = []

  function addChord(chord: string) {
    if (!distinctChordsSet.has(chord)) {
      distinctChordsSet.add(chord)
      distinctChords.push(chord)
    }
  }

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim()

    // Empty line / stanza separator
    if (!trimmed) {
      parsedLines.push({ segments: [] })
      continue
    }

    // Section header check, e.g. "[Verse 1]", "[Chorus]", "[Bridge]"
    const sectionMatch = trimmed.match(/^\[([^\]]+)\]$/)
    if (sectionMatch && !isChord(sectionMatch[1])) {
      parsedLines.push({
        isSectionHeader: true,
        sectionName: sectionMatch[1].trim(),
        segments: [],
      })
      continue
    }

    // Parse bracket syntax within lyric lines
    const segments: BracketSegment[] = []
    const tokens = rawLine.split(/(\[[^\]]+\])/)
    let pendingChord: string | undefined = undefined

    for (const token of tokens) {
      if (!token) continue

      if (token.startsWith('[') && token.endsWith(']')) {
        const inner = token.slice(1, -1).trim()
        if (isChord(inner)) {
          // If a chord was already pending without any lyric in between (e.g. "[Am][C]"),
          // flush the previous chord with empty lyric.
          if (pendingChord !== undefined) {
            segments.push({ chord: pendingChord, lyric: '' })
          }
          pendingChord = inner
          addChord(inner)
        } else {
          // Bracketed content that is NOT a chord (e.g. "(whistle)" or non-chord bracket)
          // Treat as lyric text
          if (pendingChord !== undefined) {
            segments.push({ chord: pendingChord, lyric: token })
            pendingChord = undefined
          } else {
            segments.push({ lyric: token })
          }
        }
      } else {
        // Plain lyric text
        segments.push({
          chord: pendingChord,
          lyric: token,
        })
        pendingChord = undefined
      }
    }

    // If there is a trailing chord at the end of the line (e.g. "...river flow [Am]")
    if (pendingChord !== undefined) {
      segments.push({ chord: pendingChord, lyric: '' })
      pendingChord = undefined
    }

    parsedLines.push({ segments })
  }

  return {
    lines: parsedLines,
    distinctChords,
  }
}

/** Keep bracket formatting and replace only valid chord tokens. Indices match
 * the original text lines, including headers and blank lines. */
export function mapBracketChords(content: string, replace: (chord: string, line: number, occurrence: number) => string): string {
  return content.split(/(\r?\n)/).map((line, index) => {
    if (index % 2 !== 0) return line
    let occurrence = 0
    return line.replace(/\[([^\]]+)\]/g, (token: string, symbol: string) =>
      isChord(symbol) ? `[${replace(symbol.trim(), index / 2, occurrence++)}]` : token,
    )
  }).join('')
}
