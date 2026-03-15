import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import EmailBuilderClient from './client'

export default async function EmailBuilderPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('artist_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!profile) redirect('/onboarding')

  const { data: opportunities } = await supabase.from('opportunities').select('*')
  const { data: contacts } = await supabase.from('contacts').select('*').order('name')

  return <EmailBuilderClient profile={profile} opportunities={opportunities ?? []} contacts={contacts ?? []} />
}
