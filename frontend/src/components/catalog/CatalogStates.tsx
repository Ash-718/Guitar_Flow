import { CircleAlert, Guitar } from 'lucide-react'
import type { ReactNode } from 'react'

export function CatalogState({ title, children, retry }: { title: string; children?: ReactNode; retry?: () => void }) {
  const Icon = retry ? CircleAlert : Guitar
  return (
    <div className="catalog-state" role={retry ? 'alert' : undefined}>
      <span className="state-icon"><Icon size={23} /></span>
      <h2>{title}</h2>
      {children && <div>{children}</div>}
      {retry && <button className="secondary-action" onClick={retry}>Try again</button>}
    </div>
  )
}

export function CardSkeletons() {
  return (
    <div className="song-grid" aria-label="Loading" role="status">
      {Array.from({ length: 4 }, (_, index) => (
        <div className="song-card skeleton-card" key={index} aria-hidden="true">
          <div className="skeleton skeleton-cover" />
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-line" />
        </div>
      ))}
    </div>
  )
}
