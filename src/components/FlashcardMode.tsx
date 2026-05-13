import { useState } from 'react'
import { ArrowLeft, ChevronLeft, RotateCcw, CheckCircle, XCircle } from 'lucide-react'

interface Card { term: string; definition: string; example?: string }

interface Props {
  cards: Card[]
  deckName: string
  onBack: () => void
}

export default function FlashcardMode({ cards, deckName, onBack }: Props) {
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState<Set<number>>(new Set())
  const [unsure, setUnsure] = useState<Set<number>>(new Set())
  const [finished, setFinished] = useState(false)

  const card = cards[index]
  const progress = ((index + 1) / cards.length) * 100

  const go = (dir: 1 | -1) => {
    setFlipped(false)
    setTimeout(() => {
      const next = index + dir
      if (next < 0) return
      if (next >= cards.length) { setFinished(true); return }
      setIndex(next)
    }, 150)
  }

  const markKnown = () => {
    setKnown(s => new Set([...s, index]))
    setUnsure(s => { const n = new Set(s); n.delete(index); return n })
    go(1)
  }
  const markUnsure = () => {
    setUnsure(s => new Set([...s, index]))
    setKnown(s => { const n = new Set(s); n.delete(index); return n })
    go(1)
  }

  if (finished) {
    return (
      <div className="min-h-screen bg-[#0f0e17] flex flex-col">
        <header className="border-b border-white/10 px-4 py-4">
          <div className="max-w-2xl mx-auto flex items-center gap-3">
            <button onClick={onBack} className="text-gray-400 hover:text-white transition">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-white font-bold text-lg">{deckName}</h1>
          </div>
        </header>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-sm">
            <div className="text-5xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-white mb-2">Round complete!</h2>
            <p className="text-gray-400 mb-6">
              You know <span className="text-green-400 font-semibold">{known.size}</span> of {cards.length} words.{' '}
              <span className="text-yellow-400 font-semibold">{unsure.size}</span> still need review.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => { setIndex(0); setFlipped(false); setFinished(false) }}
                className="px-5 py-2.5 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition font-medium"
              >
                Restart
              </button>
              <button
                onClick={onBack}
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition font-medium"
              >
                Back to Modes
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0f0e17] flex flex-col">
      <header className="border-b border-white/10 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button onClick={onBack} aria-label="Go back" className="text-gray-400 hover:text-white transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-white font-bold text-lg">{deckName}</h1>
          <span className="text-gray-500 text-sm ml-auto">{index + 1} / {cards.length}</span>
        </div>
      </header>

      {/* Progress bar */}
      <div className="h-1 bg-white/5">
        <div
          className="h-full bg-indigo-500 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6">
        {/* Status badges */}
        <div className="flex gap-3">
          <span className="text-xs text-green-400 flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" /> {known.size} known
          </span>
          <span className="text-xs text-yellow-400 flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5" /> {unsure.size} unsure
          </span>
        </div>

        {/* Card */}
        <div
          className="w-full max-w-md cursor-pointer"
          onClick={() => setFlipped(f => !f)}
          style={{ perspective: '1000px' }}
        >
          <div
            className="relative w-full"
            style={{
              transformStyle: 'preserve-3d',
              transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              transition: 'transform 0.4s ease',
              minHeight: '240px',
            }}
          >
            {/* Front */}
            <div
              className="absolute inset-0 bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center backface-hidden"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <div className="text-xs text-indigo-400 uppercase tracking-widest mb-4">Term</div>
              <div className="text-2xl font-bold text-white text-center">{card.term}</div>
              <div className="text-gray-500 text-sm mt-4">Tap to reveal definition</div>
            </div>
            {/* Back */}
            <div
              className="absolute inset-0 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-6 flex flex-col items-center justify-center"
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            >
              <div className="text-xs text-indigo-400 uppercase tracking-widest mb-4">Definition</div>
              <div className="text-lg text-white text-center leading-relaxed">{card.definition}</div>
              {card.example && (
                <div className="mt-4 text-sm text-gray-400 text-center italic">"{card.example}"</div>
              )}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4 w-full max-w-md">
          <button
            onClick={markUnsure}
            className="flex-1 py-3 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-xl font-medium hover:bg-yellow-500/20 transition flex items-center justify-center gap-2"
          >
            <XCircle className="w-4 h-4" /> Still learning
          </button>
          <button
            onClick={() => go(-1)}
            disabled={index === 0}
            className="p-3 bg-white/5 border border-white/10 rounded-xl text-gray-400 hover:text-white disabled:opacity-30 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={markKnown}
            className="flex-1 py-3 bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl font-medium hover:bg-green-500/20 transition flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-4 h-4" /> Got it!
          </button>
        </div>

        <button
          onClick={() => setFlipped(false)}
          className="text-gray-600 hover:text-gray-400 text-xs flex items-center gap-1 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Flip back
        </button>
      </div>
    </div>
  )
}
