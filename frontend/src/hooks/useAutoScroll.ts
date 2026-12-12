import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

/** Continuous, frame-driven auto-scroll (never line-by-line jumps).
 * `speed` is in pixels/second. Progress is tracked via the container's own
 * scroll events, so it stays accurate whether the scroll came from this
 * hook's own rAF loop or the user dragging/swiping the content manually. */
export function useAutoScroll(containerRef: RefObject<HTMLElement | null>, speed: number, isPlaying: boolean, ready = true) {
  const [progress, setProgress] = useState(0)
  const rafRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number | null>(null)

  const recomputeProgress = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    const max = el.scrollHeight - el.clientHeight
    setProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 0)
  }, [containerRef])

  useEffect(() => {
    const el = containerRef.current
    if (!ready || !el) return
    el.addEventListener('scroll', recomputeProgress, { passive: true })
    recomputeProgress()
    return () => el.removeEventListener('scroll', recomputeProgress)
  }, [containerRef, recomputeProgress, ready])

  useEffect(() => {
    if (!isPlaying || !ready) {
      lastTimeRef.current = null
      return
    }

    let position = containerRef.current?.scrollTop ?? 0
    let lastWritten = position

    function tick(time: number) {
      const el = containerRef.current
      if (el && lastTimeRef.current !== null) {
        const dt = (time - lastTimeRef.current) / 1000
        const max = el.scrollHeight - el.clientHeight
        if (max > 0) {
          if (el.scrollTop !== lastWritten) position = el.scrollTop
          position = Math.min(max, position + speed * dt)
          el.scrollTop = position
          lastWritten = el.scrollTop
        }
      }
      lastTimeRef.current = time
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      lastTimeRef.current = null
    }
  }, [isPlaying, speed, containerRef, ready])

  const restart = useCallback(() => {
    const el = containerRef.current
    if (el) el.scrollTop = 0
  }, [containerRef])

  return { progress, restart }
}
