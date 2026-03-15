export type ArtType =
  | 'Sculpture'
  | 'Painting'
  | 'Photography'
  | 'Mural'
  | 'Street Art'
  | 'Installation'
  | 'Digital Art'
  | 'Illustration'
  | 'Textile'
  | 'Mixed Media'
  | 'Print'
  | 'Video Art'

export type RevenueGoal =
  | 'Commission Work'
  | 'Brand Partnerships'
  | 'Gallery Sales'
  | 'Grants & Residencies'
  | 'Licensing'
  | 'Teaching & Workshops'
  | 'Public Art Commissions'

export interface ArtistProfile {
  id: string
  user_id: string
  artist_name: string
  bio: string
  location: string
  art_types: ArtType[]
  primary_revenue_goal: RevenueGoal
  created_at: string
  updated_at: string
}

export interface Opportunity {
  id: string
  type: string
  company: string
  budget_range: string
  description: string
  tags: string[]
  art_type_fit: ArtType[]
  created_at: string
}

export interface Contact {
  id: string
  name: string
  role: string
  company: string
  industry: string
  email: string
  notes: string
  created_at: string
}

export interface PortfolioItem {
  id: string
  user_id: string
  title: string
  description: string
  dimensions_medium: string
  year: number
  image_url: string
  ai_proposal: string | null
  created_at: string
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}
