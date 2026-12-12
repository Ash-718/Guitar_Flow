export function ProgressBar({ progress }: { progress: number }) {
  return (
    <div className="h-1 w-full" style={{ background: 'var(--border)' }} role="progressbar" aria-label="Song progress" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div
        className="h-full"
        style={{ width: `${progress * 100}%`, background: 'var(--accent)', transition: 'width 80ms linear' }}
      />
    </div>
  )
}
