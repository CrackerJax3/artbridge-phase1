import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PortfolioClient from './client'

export default async function PortfolioPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('artist_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!profile) redirect('/onboarding')

  const { data: items } = await supabase
    .from('portfolio_items')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return <PortfolioClient profile={profile} initialItems={items ?? []} userId={user.id} />
}
