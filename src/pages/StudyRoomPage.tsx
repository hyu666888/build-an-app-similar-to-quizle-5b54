import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Copy, Users, CheckCircle, ChevronRight, ChevronLeft, Zap } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { satVocab } from '../data/sat-vocab'
import { ssatVocab } from '../data/ssat-vocab'
import { cn } from '../lib/cn'

interface Props { onBack: () => void }

function generateCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

interface Member {
  user_id: string
  username: string
  score: number
  answered: boolean
}

interface RoomData {
  id: string
  code: string
  host_id: string
  deck_id: string
  current_card_index: number
  state: string
}

export default function StudyRoomPage({ onBack }: Props) {
  const { user } = useAuth()
  const [view, setView] = useState<'lobby' | 'in_room'>('lobby')
  const [roomCode, setRoomCode] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [selectedDeck, setSelectedDeck] = useState<'sat' | 'ssat'>('sat')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [room, setRoom] = useState<RoomData | null>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [flipped, setFlipped] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)
  const channelRef = useRef<any>(null)

  const cards = selectedDeck === 'sat' ? satVocab : ssatVocab
  const currentCard = room ? cards[room.current_card_index] : null
  const isHost = room?.host_id === user?.id
  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || 'You'

  async function createRoom() {
    if (!user) return
    setLoading(true)
    setError('')
    const code = generateCode()
    const { data, error: err } = await supabase
      .from('study_rooms')
      .insert({ code, host_id: user.id, deck_id: selectedDeck, state: 'waiting', current_card_index: 0 })
      .select()
      .single()

    if (err || !data) { setError('Could not create room. Please try again.'); setLoading(false); return }
    setRoom(data)
    setRoomCode(code)
    await joinRoomChannel(data, true)
    setView('in_room')
    setLoading(false)
  }

  async function joinRoom() {
    if (!user || !joinCode.trim()) return
    setLoading(true)
    setError('')
    const { data, error: err } = await supabase
      .from('study_rooms')
      .select()
      .eq('code', joinCode.trim().toUpperCase())
      .single()

    if (err || !data) { setError('Room not found. Check the code and try again.'); setLoading(false); return }
    setRoom(data)
    setRoomCode(data.code)
    setSelectedDeck(data.deck_id)
    await joinRoomChannel(data, false)
    setView('in_room')
    setLoading(false)
  }

  async function joinRoomChannel(roomData: RoomData, _asHost: boolean) {
    const channel = supabase.channel(`room:${roomData.id}`, {
      config: { presence: { key: user!.id } },
    })

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState()
        const memberList: Member[] = Object.values(state).flat().map((p: any) => ({
          user_id: p.user_id,
          username: p.username,
          score: p.score ?? 0,
          answered: p.answered ?? false,
        }))
        setMembers(memberList)
      })
      .on('broadcast', { event: 'card_change' }, ({ payload }) => {
        setRoom(prev => prev ? { ...prev, current_card_index: payload.index } : prev)
        setFlipped(false)
      })
      .on('broadcast', { event: 'score_update' }, ({ payload }) => {
        setMembers(prev => prev.map(m => m.user_id === payload.user_id ? { ...m, score: payload.score } : m))
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ user_id: user!.id, username, score: 0, answered: false })
        }
      })

    channelRef.current = channel
  }

  useEffect(() => {
    return () => { channelRef.current?.unsubscribe() }
  }, [])

  async function nextCard() {
    if (!room || !isHost) return
    const nextIndex = (room.current_card_index + 1) % cards.length
    await supabase.from('study_rooms').update({ current_card_index: nextIndex }).eq('id', room.id)
    channelRef.current?.send({ type: 'broadcast', event: 'card_change', payload: { index: nextIndex } })
    setRoom(prev => prev ? { ...prev, current_card_index: nextIndex } : prev)
    setFlipped(false)
  }

  async function prevCard() {
    if (!room || !isHost) return
    const prevIndex = (room.current_card_index - 1 + cards.length) % cards.length
    await supabase.from('study_rooms').update({ current_card_index: prevIndex }).eq('id', room.id)
    channelRef.current?.send({ type: 'broadcast', event: 'card_change', payload: { index: prevIndex } })
    setRoom(prev => prev ? { ...prev, current_card_index: prevIndex } : prev)
    setFlipped(false)
  }

  async function markKnown() {
    if (!user) return
    const myMember = members.find(m => m.user_id === user.id)
    const newScore = (myMember?.score ?? 0) + 1
    await channelRef.current?.track({ user_id: user.id, username, score: newScore, answered: true })
    channelRef.current?.send({ type: 'broadcast', event: 'score_update', payload: { user_id: user.id, score: newScore } })
    setMembers(prev => prev.map(m => m.user_id === user.id ? { ...m, score: newScore, answered: true } : m))
  }

  function copyCode() {
    navigator.clipboard.writeText(roomCode)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  if (view === 'lobby') {
    return (
      <div className="min-h-screen bg-[#0f0e17]">
        <header className="border-b border-white/10 px-4 py-4">
          <div className="max-w-2xl mx-auto flex items-center gap-3">
            <button onClick={onBack} className="text-gray-400 hover:text-white transition"><ArrowLeft className="w-5 h-5" /></button>
            <h1 className="text-white font-bold text-lg">Study Room</h1>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
          {/* Create */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
            <h2 className="text-white font-semibold flex items-center gap-2"><Zap className="w-4 h-4 text-yellow-400" /> Create a Room</h2>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Pick a deck</label>
              <div className="flex gap-2">
                {(['sat', 'ssat'] as const).map(d => (
                  <button
                    key={d}
                    onClick={() => setSelectedDeck(d)}
                    className={cn(
                      'flex-1 py-2.5 rounded-xl text-sm font-medium border transition',
                      selectedDeck === d
                        ? 'bg-indigo-600/30 border-indigo-500/50 text-indigo-300'
                        : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                    )}
                  >
                    {d.toUpperCase()} Vocab
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={createRoom}
              disabled={loading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl transition"
            >
              {loading ? 'Creating…' : 'Create Room'}
            </button>
          </div>

          {/* Join */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
            <h2 className="text-white font-semibold flex items-center gap-2"><Users className="w-4 h-4 text-indigo-400" /> Join a Room</h2>
            <input
              type="text"
              value={joinCode}
              onChange={e => setJoinCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && joinRoom()}
              placeholder="Enter room code (e.g. AB1CD2)"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 tracking-widest font-mono focus:ring-1 focus:ring-indigo-500 transition"
              maxLength={6}
            />
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button
              onClick={joinRoom}
              disabled={loading || !joinCode.trim()}
              className="w-full py-3 bg-white/10 hover:bg-white/15 disabled:opacity-40 text-white font-semibold rounded-xl transition border border-white/10"
            >
              {loading ? 'Joining…' : 'Join Room'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // In Room
  return (
    <div className="min-h-screen bg-[#0f0e17] flex flex-col">
      <header className="border-b border-white/10 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button onClick={() => { channelRef.current?.unsubscribe(); setView('lobby') }} className="text-gray-400 hover:text-white transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-white font-bold text-lg">Room: {roomCode}</h1>
          <button onClick={copyCode} className={cn('ml-auto flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition', copiedCode ? 'bg-green-500/20 border-green-500/30 text-green-400' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white')}>
            <Copy className="w-3.5 h-3.5" />
            {copiedCode ? 'Copied!' : 'Copy code'}
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full px-4 py-6 gap-4">
        {/* Members */}
        <div className="flex gap-2 flex-wrap">
          {members.map(m => (
            <div key={m.user_id} className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5">
              <div className="w-2 h-2 bg-green-400 rounded-full" />
              <span className="text-white text-sm font-medium">{m.username}</span>
              <span className="text-indigo-400 text-xs font-semibold">{m.score}</span>
            </div>
          ))}
          {members.length <= 1 && (
            <div className="text-gray-500 text-sm py-1">Waiting for friends… share the code above!</div>
          )}
        </div>

        {/* Card */}
        {currentCard && (
          <div
            className="flex-1 cursor-pointer min-h-[200px]"
            onClick={() => setFlipped(f => !f)}
            style={{ perspective: '1000px' }}
          >
            <div
              className="relative w-full h-full"
              style={{
                transformStyle: 'preserve-3d',
                transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                transition: 'transform 0.4s ease',
                minHeight: '200px',
              }}
            >
              <div
                className="absolute inset-0 bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <div className="text-xs text-indigo-400 uppercase tracking-widest mb-3">Term</div>
                <div className="text-2xl font-bold text-white text-center">{currentCard.term}</div>
                <div className="text-gray-500 text-sm mt-3">Tap to flip</div>
              </div>
              <div
                className="absolute inset-0 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-6 flex flex-col items-center justify-center"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                <div className="text-xs text-indigo-400 uppercase tracking-widest mb-3">Definition</div>
                <div className="text-lg text-white text-center leading-relaxed">{currentCard.definition}</div>
                {currentCard.example && (
                  <div className="mt-3 text-sm text-gray-400 text-center italic">"{currentCard.example}"</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Card number */}
        <div className="text-center text-gray-500 text-sm">
          Card {(room?.current_card_index ?? 0) + 1} of {cards.length}
        </div>

        {/* Controls */}
        <div className="flex gap-3">
          {isHost && (
            <button
              onClick={prevCard}
              className="p-3 bg-white/5 border border-white/10 rounded-xl text-gray-400 hover:text-white transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={markKnown}
            className="flex-1 py-3 bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl font-medium hover:bg-green-500/20 transition flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-4 h-4" /> I know this! (+1)
          </button>
          {isHost && (
            <button
              onClick={nextCard}
              className="p-3 bg-indigo-600 rounded-xl text-white hover:bg-indigo-500 transition"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
        {!isHost && <p className="text-xs text-gray-600 text-center">The host controls card navigation</p>}
      </div>
    </div>
  )
}
