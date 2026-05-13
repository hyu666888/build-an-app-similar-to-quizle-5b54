import { useState } from 'react'
import { ArrowLeft, CheckCircle } from 'lucide-react'
import { cn } from '../lib/cn'

interface Card { term: string; definition: string }
interface Props { cards: Card[]; deckName: string; onBack: () => void }

interface Question {
  term: string
  correctDef: string
  choices: string[]
}

function buildQuestions(cards: Card[]): Question[] {
  return cards.map(card => {
    const others = cards.filter(c => c.term !== card.term)
    const wrongChoices = others.sort(() => Math.random() - 0.5).slice(0, 3).map(c => c.definition)
    const choices = [...wrongChoices, card.definition].sort(() => Math.random() - 0.5)
    return { term: card.term, correctDef: card.definition, choices }
  })
}

export default function QuizMode({ cards, deckName, onBack }: Props) {
  const [questions] = useState(() => buildQuestions(cards).slice(0, 20))
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  const q = questions[current]

  const handleSelect = (choice: string) => {
    if (selected) return
    setSelected(choice)
    if (choice === q.correctDef) setScore(s => s + 1)
    setTimeout(() => {
      if (current + 1 >= questions.length) setFinished(true)
      else { setCurrent(c => c + 1); setSelected(null) }
    }, 1200)
  }

  if (finished) {
    const pct = Math.round((score / questions.length) * 100)
    const emoji = pct >= 80 ? '🎉' : pct >= 60 ? '👍' : '📚'
    return (
      <div className="min-h-screen bg-[#0f0e17] flex flex-col">
        <header className="border-b border-white/10 px-4 py-4">
          <div className="max-w-2xl mx-auto flex items-center gap-3">
            <button onClick={onBack} aria-label="Go back" className="text-gray-400 hover:text-white transition"><ArrowLeft className="w-5 h-5" /></button>
            <h1 className="text-white font-bold text-lg">{deckName} — Quiz</h1>
          </div>
        </header>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-sm">
            <div className="text-5xl mb-4">{emoji}</div>
            <h2 className="text-2xl font-bold text-white mb-2">Quiz complete!</h2>
            <div className="text-5xl font-bold text-indigo-400 mb-2">{pct}%</div>
            <p className="text-gray-400 mb-6">{score} / {questions.length} correct</p>
            <div className="flex gap-3 justify-center">
              <button onClick={onBack} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition font-medium">
                Back to Modes
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const progress = ((current + 1) / questions.length) * 100

  return (
    <div className="min-h-screen bg-[#0f0e17] flex flex-col">
      <header className="border-b border-white/10 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button onClick={onBack} className="text-gray-400 hover:text-white transition"><ArrowLeft className="w-5 h-5" /></button>
          <h1 className="text-white font-bold text-lg">{deckName} — Quiz</h1>
          <span className="text-gray-500 text-sm ml-auto">{current + 1} / {questions.length}</span>
        </div>
      </header>
      <div className="h-1 bg-white/5">
        <div className="h-full bg-violet-500 transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <div className="flex-1 flex flex-col items-center p-6 max-w-2xl mx-auto w-full gap-6 pt-8">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 w-full text-center">
          <div className="text-xs text-violet-400 uppercase tracking-widest mb-3">What does this mean?</div>
          <div className="text-2xl font-bold text-white">{q.term}</div>
        </div>

        <div className="grid grid-cols-1 gap-3 w-full">
          {q.choices.map((choice, i) => {
            let style = 'bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'
            if (selected) {
              if (choice === q.correctDef) style = 'bg-green-500/20 border-green-500/40 text-green-300'
              else if (choice === selected) style = 'bg-red-500/20 border-red-500/40 text-red-300'
              else style = 'bg-white/5 border border-white/5 text-gray-600'
            }
            return (
              <button
                key={i}
                onClick={() => handleSelect(choice)}
                className={cn('w-full px-4 py-4 rounded-xl text-left text-sm leading-relaxed transition focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:outline-none', style)}
              >
                <span className="font-semibold mr-2 text-xs opacity-60">{String.fromCharCode(65 + i)}.</span>
                {choice}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2 text-sm">
          <CheckCircle className="w-4 h-4 text-green-400" />
          <span className="text-gray-400">Score: <span className="text-white font-semibold">{score}</span></span>
        </div>
      </div>
    </div>
  )
}
