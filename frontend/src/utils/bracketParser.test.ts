import { describe, expect, it } from 'vitest'
import { isChord, parseBracketContent } from './bracketParser'

describe('bracketParser', () => {
  describe('STRICT_CHORD_REGEX and isChord', () => {
    it('matches valid standard guitar chords', () => {
      expect(isChord('C')).toBe(true)
      expect(isChord('Am')).toBe(true)
      expect(isChord('F#m7')).toBe(true)
      expect(isChord('Bb')).toBe(true)
      expect(isChord('C/E')).toBe(true)
      expect(isChord('G/B')).toBe(true)
      expect(isChord('Dsus4')).toBe(true)
      expect(isChord('Aadd9')).toBe(true)
      expect(isChord('E7')).toBe(true)
    })

    it('rejects non-chord section headers and words', () => {
      expect(isChord('Verse 1')).toBe(false)
      expect(isChord('Chorus')).toBe(false)
      expect(isChord('Bridge')).toBe(false)
      expect(isChord('Intro')).toBe(false)
      expect(isChord('Outro')).toBe(false)
      expect(isChord('Solo')).toBe(false)
      expect(isChord('Hello')).toBe(false)
    })
  })

  describe('parseBracketContent', () => {
    it('parses inline chords above lyrics', () => {
      const content = '[Am]Walk down by the [C]river side'
      const { lines, distinctChords } = parseBracketContent(content)

      expect(distinctChords).toEqual(['Am', 'C'])
      expect(lines).toHaveLength(1)
      expect(lines[0].segments).toEqual([
        { chord: 'Am', lyric: 'Walk down by the ' },
        { chord: 'C', lyric: 'river side' },
      ])
    })

    it('handles lines that start with lyrics before any chord', () => {
      const content = 'She was [G]standing in the [Em]rain'
      const { lines, distinctChords } = parseBracketContent(content)

      expect(distinctChords).toEqual(['G', 'Em'])
      expect(lines[0].segments).toEqual([
        { chord: undefined, lyric: 'She was ' },
        { chord: 'G', lyric: 'standing in the ' },
        { chord: 'Em', lyric: 'rain' },
      ])
    })

    it('handles consecutive chords with no lyrics between them', () => {
      const content = '[Am][C] Instrumental'
      const { lines, distinctChords } = parseBracketContent(content)

      expect(distinctChords).toEqual(['Am', 'C'])
      expect(lines[0].segments).toEqual([
        { chord: 'Am', lyric: '' },
        { chord: 'C', lyric: ' Instrumental' },
      ])
    })

    it('handles trailing chords at end of line', () => {
      const content = 'Waters [Am]'
      const { lines, distinctChords } = parseBracketContent(content)

      expect(distinctChords).toEqual(['Am'])
      expect(lines[0].segments).toEqual([
        { chord: undefined, lyric: 'Waters ' },
        { chord: 'Am', lyric: '' },
      ])
    })

    it('identifies section headers', () => {
      const content = `[Verse 1]\n[Am]Hello [C]world\n\n[Chorus]\n[G]Sing along`
      const { lines, distinctChords } = parseBracketContent(content)

      expect(distinctChords).toEqual(['Am', 'C', 'G'])
      expect(lines[0]).toEqual({
        isSectionHeader: true,
        sectionName: 'Verse 1',
        segments: [],
      })
      expect(lines[1].segments).toHaveLength(2)
      expect(lines[2].segments).toEqual([]) // empty spacer
      expect(lines[3]).toEqual({
        isSectionHeader: true,
        sectionName: 'Chorus',
        segments: [],
      })
    })
  })
})
