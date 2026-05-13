import { useState, useEffect } from 'react'
import { ArrowLeft, Timer } from 'lucide-react'
import { cn } from '../lib/cn'

interface Card { term: string; definition: string }
interface Props { cards: Card[]; deckName: string; onBack: () => void }

interface Tile {
  id: string
  text: string
  type: 'term' | 'def'
  pairId: string
  matched: boolean
}

function buildTiles(cards: Card[]): Tile[] {
  const subset = cards.slice(0, 6)
  const tiles: Tile[] = []
  subset.forEach((c, i) => {
    tiles.push({ id: `t-${i}`, text: c.term, type: 'term', pairId: String(i), matched: false })
    tiles.push({ id: `d-${i}`, text: c.definition, type: 'def', pairId: String(i), matched: false })
  })
  return tiles.sort(() => Math.random() - 0.5)
}

export default function MatchMode({ cards, deckName, onBack }: Props) {
  const [tiles, setTiles] = useState<Tile[]>(() => buildTiles(cards))
  const [selected, setSelected] = useState<string | null>(null)
  const [wrong, setWrong] = useState<string[]>([])
  const [seconds, setSeconds] = useState(0)
  const [finished, setFinished] = useState(false)
  const [, setBestTime] = useState<number | null>(null)

  useEffect(() => {
    if (finished) return
    const t = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [finished])

  const handleSelect = (tile: Tile) => {
    if (tile.matched || wrong.includes(tile.id)) return

    if (!selected) {
      setSelected(tile.id)
      return
    }
    if (selected === tile.id) { setSelected(null); return }

    const selTile = tiles.find(t => t.id === selected)!
    if (selTile.pairId === tile.pairId && selTile.type !== tile.type) {
      const updated = tiles.map(t =>
        t.pairId === tile.pairId ? { ...t, matched: true } : t
      )
      setTiles(updated)
      setSelected(null)
      if (updated.every(t => t.matched)) {
        setFinished(true)
        setBestTime(prev => prev === null ? seconds : Math.min(prev, seconds))
      }
    } else {
      setWrong([selected, tile.id])
      setSelected(null)
      setTimeout(() => setWrong([]), 700)
    }
  }

  const reset = () => {
    setTiles(buildTiles(cards))
    setSelected(null)
    setWrong([])
    setSeconds(0)
    setFinished(false)
  }

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  if (finished) {
    return (
      <div className="min-h-screen bg-[#0f0e17] flex flex-col">
        <header className="border-b border-white/10 px-4 py-4">
          <div className="max-w-2xl mx-auto flex items-center gap-3">
            <button onClick={onBack} aria-label="Go back" className="text-gray-400 hover:text-white transition"><ArrowLeft className="w-5 h-5" /></button>
            <h1 className="text-white font-bold text-lg">{deckName} — Match</h1>
          </div>
        </header>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-sm">
            <div className="text-5xl mb-4">⚡</div>
            <h2 className="text-2xl font-bold text-white mb-2">All matched!</h2>
            <div className="text-4xl font-bold text-emerald-400 mb-1">{fmt(seconds)}</div>
            <p className="text-gray-400 mb-6">Your time</p>
            <div className="flex gap-3 justify-center">
              <button onClick={reset} className="px-5 py-2.5 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition font-medium">
                Play again
              </button>
              <button onClick={onBack} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition font-medium">
                Back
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
          <button onClick={onBack} aria-label="Go back" className="text-gray-400 hover:text-white transition"><ArrowLeft className="w-5 h-5" /></button>
          <h1 className="text-white font-bold text-lg">{deckName} — Match</h1>
          <div className="ml-auto flex items-center gap-1.5 text-emerald-400">
            <Timer className="w-4 h-4" />
            <span className="font-mono font-semibold">{fmt(seconds)}</span>
          </div>
        </div>
      </header>

      <div className="flex-1 p-4 max-w-2xl mx-auto w-full">
        <p className="text-gray-400 text-sm text-center mb-4">Match each term to its definition</p>
        <div className="grid grid-cols-2 gap-2">
          {tiles.map(tile => {
            const isSelected = selected === tile.id
            const isWrong = wrong.includes(tile.id)
            return (
              <button
                key={tile.id}
                onClick={() => handleSelect(tile)}
                disabled={tile.matched}
                className={cn(
                  'p-3 rounded-xl text-sm text-left leading-snug transition border h-[88px] flex items-center',
                  tile.matched && 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300 cursor-default opacity-60',
                  isSelected && !tile.matched && 'bg-indigo-600/20 border-indigo-500/40 text-white',
                  isWrong && 'bg-red-500/20 border-red-500/40 text-red-300',
                  !tile.matched && !isSelected && !isWrong && 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'
                )}
              >
                {tile.text}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
