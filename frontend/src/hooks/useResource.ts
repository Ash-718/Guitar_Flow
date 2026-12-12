import { useEffect, useState } from 'react'

interface Result<T> {
  load: () => Promise<T>
  attempt: number
  data?: T
  error?: true
}

export function useResource<T>(load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result<T>>()

  useEffect(() => {
    let active = true
    load().then(
      (data) => { if (active) setResult({ load, attempt, data }) },
      () => { if (active) setResult({ load, attempt, error: true }) },
    )
    return () => { active = false }
  }, [load, attempt])

  const current = result?.load === load && result.attempt === attempt ? result : undefined
  return { data: current?.data, error: current?.error, retry: () => setAttempt((value) => value + 1) }
}
