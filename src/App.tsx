import { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import AuthPage from './pages/AuthPage'
import HomePage from './pages/HomePage'
import DeckPage from './pages/DeckPage'
import FriendsPage from './pages/FriendsPage'
import StudyRoomPage from './pages/StudyRoomPage'

type Page = 'home' | 'deck' | 'friends' | 'rooms'

function App() {
  const { session, loading } = useAuth()
  const [page, setPage] = useState<Page>('home')
  const [deckId, setDeckId] = useState<string>('')

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0e17] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!session) return <AuthPage />

  if (page === 'deck') return <DeckPage deckId={deckId} onBack={() => setPage('home')} />
  if (page === 'friends') return <FriendsPage onBack={() => setPage('home')} />
  if (page === 'rooms') return <StudyRoomPage onBack={() => setPage('home')} />

  return (
    <HomePage
      onSelectDeck={id => { setDeckId(id); setPage('deck') }}
      onOpenFriends={() => setPage('friends')}
      onOpenRooms={() => setPage('rooms')}
    />
  )
}

export default function Root() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  )
}
