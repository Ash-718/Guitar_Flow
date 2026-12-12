import { lazy, Suspense } from 'react'
import { CardSkeletons } from './components/catalog/CatalogStates'
import { Route, Routes } from 'react-router-dom'
import { Dashboard } from './components/layout/Dashboard'
import { Home, PersonalSongs } from './pages/Home'

const SongView = lazy(() => import('./pages/SongView').then((module) => ({ default: module.SongView })))
const PlayMode = lazy(() => import('./pages/PlayMode').then((module) => ({ default: module.PlayMode })))
const ChordLibrary = lazy(() => import('./pages/ChordLibrary').then((module) => ({ default: module.ChordLibrary })))
const SavedSongs = lazy(() => import('./pages/SavedSongs').then((module) => ({ default: module.SavedSongs })))
const EditedSongs = lazy(() => import('./pages/EditedSongs').then((module) => ({ default: module.EditedSongs })))
const Login = lazy(() => import('./pages/Login').then((module) => ({ default: module.Login })))
const Signup = lazy(() => import('./pages/Signup').then((module) => ({ default: module.Signup })))

export default function App() {
  return (
    <Suspense fallback={<div className="page-content"><CardSkeletons /></div>}>
      <Routes>
        <Route path="/songs/:id/play" element={<PlayMode />} />
        <Route element={<Dashboard />}>
          <Route index element={<Home />} />
          <Route path="/library" element={<Home key="library" library />} />
          <Route path="/favourites" element={<PersonalSongs key="favourites" favourites />} />
          <Route path="/recent" element={<PersonalSongs key="recent" />} />
          <Route path="/chords" element={<ChordLibrary />} />
          <Route path="/songs/:id" element={<SongView />} />
          <Route path="/saved" element={<SavedSongs />} />
          <Route path="/edited" element={<EditedSongs />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
