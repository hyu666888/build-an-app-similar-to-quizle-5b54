import { useState, useEffect } from 'react'
import { ArrowLeft, Shuffle, BookOpen, Brain, Grid3X3 } from 'lucide-react'
import { satVocab } from '../data/sat-vocab'
import { ssatVocab } from '../data/ssat-vocab'
import FlashcardMode from '../components/FlashcardMode'
import QuizMode from '../components/QuizMode'
import MatchMode from '../components/MatchMode'

interface DeckPageProps {
  deckId: string
  onBack: () => void
}

type StudyMode = 'select' | 'flashcard' | 'quiz' | 'match'

export default function DeckPage({ deckId, onBack }: DeckPageProps) {
  const [mode, setMode] = useState<StudyMode>('select')
  const [cards, setCards] = useState<{ term: string; definition: string; example?: string }[]>([])
  const [shuffled, setShuffled] = useState(false)

  const deckName = deckId === 'sat' ? 'SAT Vocabulary' : 'SSAT Vocabulary'

  useEffect(() => {
    const source = deckId === 'sat' ? satVocab : ssatVocab
    setCards(shuffled ? [...source].sort(() => Math.random() - 0.5) : source)
  }, [deckId, shuffled])

  if (mode === 'flashcard') return <FlashcardMode cards={cards} deckName={deckName} onBack={() => setMode('select')} />
  if (mode === 'quiz') return <QuizMode cards={cards} deckName={deckName} onBack={() => setMode('select')} />
  if (mode === 'match') return <MatchMode cards={cards} deckName={deckName} onBack={() => setMode('select')} />

  return (
    <div className="min-h-screen bg-[#0f0e17]">
      <header className="border-b border-white/10 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button onClick={onBack} aria-label="Go back" className="text-gray-400 hover:text-white transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-white font-bold text-lg">{deckName}</h1>
          <span className="text-gray-500 text-sm ml-auto">{cards.length} cards</span>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-gray-400 text-sm">Choose a study mode</p>
          <button
            onClick={() => setShuffled(s => !s)}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition ${
              shuffled
                ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-400'
                : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" />
            Shuffle
          </button>
        </div>

        <div className="grid gap-3">
          <button
            onClick={() => setMode('flashcard')}
            className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-5 text-left transition group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-600/20 rounded-xl flex items-center justify-center shrink-0">
                <BookOpen className="w-6 h-6 text-indigo-400" />
              </div>
              <div>
                <div className="text-white font-semibold">Flashcards</div>
                <div className="text-gray-400 text-sm mt-0.5">Flip through cards at your own pace</div>
              </div>
            </div>
          </button>

          <button
            onClick={() => setMode('quiz')}
            className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-5 text-left transition group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-violet-600/20 rounded-xl flex items-center justify-center shrink-0">
                <Brain className="w-6 h-6 text-violet-400" />
              </div>
              <div>
                <div className="text-white font-semibold">Quiz</div>
                <div className="text-gray-400 text-sm mt-0.5">Multiple choice questions to test yourself</div>
              </div>
            </div>
          </button>

          <button
            onClick={() => setMode('match')}
            className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-5 text-left transition group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-600/20 rounded-xl flex items-center justify-center shrink-0">
                <Grid3X3 className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <div className="text-white font-semibold">Match</div>
                <div className="text-gray-400 text-sm mt-0.5">Match terms to definitions as fast as you can</div>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
