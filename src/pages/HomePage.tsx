import { BookOpen, Users, Trophy, ChevronRight, Star, Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

interface HomePageProps {
  onSelectDeck: (deckId: string) => void
  onOpenFriends: () => void
  onOpenRooms: () => void
}

const DECKS = [
  {
    id: 'sat',
    name: 'SAT Vocabulary',
    description: 'Essential words for the SAT exam — critical reading, writing, and language sections',
    category: 'SAT',
    cardCount: 175,
    color: 'from-violet-600 to-indigo-600',
    badge: 'Most Popular',
  },
  {
    id: 'ssat',
    name: 'SSAT Vocabulary',
    description: 'Key vocabulary for SSAT prep — verbal, analogies, and reading comprehension',
    category: 'SSAT',
    cardCount: 170,
    color: 'from-emerald-600 to-teal-600',
    badge: 'High Yield',
  },
]

export default function HomePage({ onSelectDeck, onOpenFriends, onOpenRooms }: HomePageProps) {
  const { user, signOut } = useAuth()
  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || 'Learner'

  return (
    <div className="min-h-screen bg-[#0f0e17]">
      {/* Header */}
      <header className="border-b border-white/10 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold text-lg">StudyBuddy</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-gray-400 text-sm hidden sm:block">{username}</span>
            <button
              onClick={signOut}
              className="text-xs text-gray-500 hover:text-gray-300 transition"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Welcome */}
        <div>
          <h2 className="text-2xl font-bold text-white">Hi, {username} 👋</h2>
          <p className="text-gray-400 mt-1">Ready to build your vocabulary?</p>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onOpenFriends}
            className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-4 text-left transition group"
          >
            <Users className="w-6 h-6 text-indigo-400 mb-2" />
            <div className="text-white font-semibold text-sm">Friends</div>
            <div className="text-gray-500 text-xs mt-0.5">Add & manage</div>
          </button>
          <button
            onClick={onOpenRooms}
            className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-4 text-left transition group"
          >
            <Zap className="w-6 h-6 text-yellow-400 mb-2" />
            <div className="text-white font-semibold text-sm">Study Room</div>
            <div className="text-gray-500 text-xs mt-0.5">Study with friends</div>
          </button>
        </div>

        {/* Decks */}
        <div>
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            Study Decks
          </h3>
          <div className="space-y-3">
            {DECKS.map(deck => (
              <button
                key={deck.id}
                onClick={() => onSelectDeck(deck.id)}
                className="w-full bg-white/5 hover:bg-white/8 border border-white/10 rounded-2xl p-5 text-left transition group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white font-semibold">{deck.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${deck.color} text-white font-medium`}>
                        {deck.badge}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm leading-relaxed">{deck.description}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <span className="text-gray-500 text-xs flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        {deck.cardCount} cards
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${deck.color} bg-clip-text text-transparent font-semibold`}>
                        {deck.category}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-gray-400 transition mt-1 shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Tips */}
        <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <Trophy className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-white font-medium text-sm">Pro tip</div>
              <div className="text-gray-400 text-sm mt-0.5">
                Create a study room and invite a friend to practice vocabulary together.
                Quiz each other in real-time for better retention!
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
