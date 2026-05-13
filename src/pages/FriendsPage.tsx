import { useState, useEffect } from 'react'
import { ArrowLeft, UserPlus, Check, X, Users, Search } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

interface Props { onBack: () => void }

interface FriendEntry {
  id: string
  username: string
  status: 'friend' | 'pending_out' | 'pending_in'
  request_id?: string
}

export default function FriendsPage({ onBack }: Props) {
  const { user } = useAuth()
  const [friends, setFriends] = useState<FriendEntry[]>([])
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState<{ id: string; username: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => { loadFriends() }, [user])

  async function loadFriends() {
    if (!user) return
    const { data } = await supabase
      .from('friend_requests')
      .select('id, from_id, to_id, status, from_profile:profiles!from_id(id, username), to_profile:profiles!to_id(id, username)')
      .or(`from_id.eq.${user.id},to_id.eq.${user.id}`)

    if (!data) return
    const entries: FriendEntry[] = data.map((r: any) => {
      const isSender = r.from_id === user.id
      const other = isSender ? r.to_profile : r.from_profile
      let status: FriendEntry['status'] = 'friend'
      if (r.status === 'pending') status = isSender ? 'pending_out' : 'pending_in'
      return { id: other.id, username: other.username, status, request_id: r.id }
    })
    setFriends(entries)
  }

  async function searchUsers() {
    if (!search.trim()) return
    setLoading(true)
    const { data } = await supabase
      .from('profiles')
      .select('id, username')
      .ilike('username', `%${search}%`)
      .neq('id', user!.id)
      .limit(5)
    setSearchResults(data || [])
    setLoading(false)
  }

  async function sendRequest(toId: string) {
    const { error } = await supabase.from('friend_requests').insert({ from_id: user!.id, to_id: toId, status: 'pending' })
    if (error) setMsg('Could not send request.')
    else { setMsg('Friend request sent!'); setSearch(''); setSearchResults([]); loadFriends() }
  }

  async function acceptRequest(requestId: string) {
    await supabase.from('friend_requests').update({ status: 'accepted' }).eq('id', requestId)
    loadFriends()
  }

  async function declineRequest(requestId: string) {
    await supabase.from('friend_requests').delete().eq('id', requestId)
    loadFriends()
  }

  const accepted = friends.filter(f => f.status === 'friend')
  const pendingIn = friends.filter(f => f.status === 'pending_in')
  const pendingOut = friends.filter(f => f.status === 'pending_out')

  return (
    <div className="min-h-screen bg-[#0f0e17]">
      <header className="border-b border-white/10 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button onClick={onBack} aria-label="Go back" className="text-gray-400 hover:text-white transition"><ArrowLeft className="w-5 h-5" /></button>
          <h1 className="text-white font-bold text-lg">Friends</h1>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Search */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Add a friend</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && searchUsers()}
              placeholder="Search by username…"
              className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
            <button
              onClick={searchUsers}
              disabled={loading}
              className="px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition disabled:opacity-50"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
          {msg && <p className="text-sm text-indigo-400 mt-2">{msg}</p>}

          {searchResults.length > 0 && (
            <div className="mt-2 space-y-2">
              {searchResults.map(u => {
                const alreadyFriend = friends.some(f => f.id === u.id)
                return (
                  <div key={u.id} className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-4 py-3">
                    <span className="text-white font-medium">{u.username}</span>
                    {alreadyFriend ? (
                      <span className="text-xs text-gray-500">Already connected</span>
                    ) : (
                      <button
                        onClick={() => sendRequest(u.id)}
                        className="flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg transition"
                      >
                        <UserPlus className="w-3.5 h-3.5" /> Add
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Incoming requests */}
        {pendingIn.length > 0 && (
          <div>
            <h3 className="text-white font-semibold mb-3 text-sm flex items-center gap-2">
              <span className="w-2 h-2 bg-yellow-400 rounded-full" />
              Requests ({pendingIn.length})
            </h3>
            <div className="space-y-2">
              {pendingIn.map(f => (
                <div key={f.id} className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-4 py-3">
                  <span className="text-white">{f.username}</span>
                  <div className="flex gap-2">
                    <button onClick={() => acceptRequest(f.request_id!)} className="p-1.5 bg-green-500/20 border border-green-500/30 text-green-400 rounded-lg hover:bg-green-500/30 transition">
                      <Check className="w-4 h-4" />
                    </button>
                    <button onClick={() => declineRequest(f.request_id!)} className="p-1.5 bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/30 transition">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Friends list */}
        <div>
          <h3 className="text-white font-semibold mb-3 text-sm flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" /> Friends ({accepted.length})
          </h3>
          {accepted.length === 0 ? (
            <div className="text-gray-500 text-sm text-center py-8">No friends yet — search above to add some!</div>
          ) : (
            <div className="space-y-2">
              {accepted.map(f => (
                <div key={f.id} className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-4 py-3">
                  <span className="text-white">{f.username}</span>
                  <span className="text-xs text-green-400">Friend</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending sent */}
        {pendingOut.length > 0 && (
          <div>
            <h3 className="text-gray-500 font-semibold mb-3 text-sm">Pending sent ({pendingOut.length})</h3>
            <div className="space-y-2">
              {pendingOut.map(f => (
                <div key={f.id} className="flex items-center justify-between bg-white/5 border border-white/5 rounded-xl px-4 py-3 opacity-60">
                  <span className="text-gray-300">{f.username}</span>
                  <span className="text-xs text-yellow-500">Waiting…</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
