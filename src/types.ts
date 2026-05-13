export interface Profile {
  id: string
  username: string
  avatar_url?: string
  created_at: string
}

export interface Deck {
  id: string
  name: string
  description: string
  category: 'SAT' | 'SSAT' | 'Custom'
  card_count: number
  created_at: string
  is_preloaded: boolean
}

export interface Card {
  id: string
  deck_id: string
  term: string
  definition: string
  example?: string
}

export interface StudyRoom {
  id: string
  code: string
  host_id: string
  deck_id: string
  state: 'waiting' | 'studying' | 'finished'
  current_card_index: number
  created_at: string
}

export interface RoomMember {
  user_id: string
  username: string
  score: number
  answered: boolean
}

export interface FriendRequest {
  id: string
  from_id: string
  to_id: string
  status: 'pending' | 'accepted'
  from_profile?: Profile
  to_profile?: Profile
}
