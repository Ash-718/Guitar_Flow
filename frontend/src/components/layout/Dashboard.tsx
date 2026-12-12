import { BookOpen, Compass, Guitar, Heart, History, LibraryBig, PanelLeftClose, PanelLeftOpen, PencilLine, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'

const browse = [
  { to: '/', label: 'Discover', icon: Compass },
  { to: '/library', label: 'Song Library', icon: LibraryBig },
  { to: '/chords', label: 'Chord Library', icon: BookOpen },
]
const personal = [
  { to: '/favourites', label: 'Favourites', icon: Heart },
  { to: '/recent', label: 'Recently Played', icon: History },
  { to: '/edited', label: 'Edited Songs', icon: PencilLine },
  { to: '/saved', label: 'My Arrangements', icon: SlidersHorizontal },
]

export function Dashboard() {
  const [collapsed, setCollapsed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const dismiss = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', dismiss)
    return () => window.removeEventListener('keydown', dismiss)
  }, [menuOpen])

  return (
    <div className={`dashboard${collapsed ? ' dashboard-collapsed' : ''}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      {menuOpen && <button type="button" className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside className={`dashboard-sidebar${menuOpen ? ' sidebar-open' : ''}`}>
        <Link to="/" className="brand" aria-label="GuitarFlow home" onClick={() => setMenuOpen(false)}>
          <span className="brand-icon"><Guitar size={23} strokeWidth={2.35} /></span>
          <span className="brand-word">Guitar<span>Flow</span></span>
        </Link>
        <button type="button" className="icon-button mobile-close" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><X size={20} /></button>
        <nav aria-label="Main navigation">
          {[{ label: 'Explore', links: browse }, { label: 'Your practice', links: personal }].map((group) => (
            <div className="nav-group" key={group.label}>
              <p>{group.label}</p>
              {group.links.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} end={to === '/'} aria-label={label} title={label} onClick={() => setMenuOpen(false)}>
                  <Icon size={19} /><span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <button type="button" className="sidebar-toggle" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed}>
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}<span>Collapse sidebar</span>
        </button>
      </aside>
      <div className="dashboard-main">
        <Header onMenu={() => setMenuOpen(true)} />
        <main id="main-content" tabIndex={-1}><Outlet /></main>
        <footer className="app-footer">
          <span>GuitarFlow prototype</span>
          <a href={import.meta.env.VITE_FEEDBACK_URL || '#feedback'} target={import.meta.env.VITE_FEEDBACK_URL ? '_blank' : undefined} rel="noreferrer">Send feedback</a>
        </footer>
      </div>
    </div>
  )
}
