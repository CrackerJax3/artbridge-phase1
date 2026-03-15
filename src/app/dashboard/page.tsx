import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Lightbulb, MessageSquare, Mail, FolderOpen, Users, TrendingUp } from 'lucide-react'
import Link from 'next/link'

export default async function DashboardPage() {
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
  const { data: contacts } = await supabase.from('contacts').select('id')
  const { data: portfolio } = await supabase.from('portfolio_items').select('id').eq('user_id', user.id)

  const matchCount = opportunities?.filter(o =>
    (o.art_type_fit as string[]).some(t => (profile.art_types as string[]).includes(t))
  ).length ?? 0

  const stats = [
    { label: 'Matched Opportunities', value: matchCount, icon: Lightbulb, color: 'text-yellow-400' },
    { label: 'Total Opportunities', value: opportunities?.length ?? 0, icon: TrendingUp, color: 'text-green-400' },
    { label: 'Contacts', value: contacts?.length ?? 0, icon: Users, color: 'text-blue-400' },
    { label: 'Portfolio Items', value: portfolio?.length ?? 0, icon: FolderOpen, color: 'text-purple-400' },
  ]

  const quickActions = [
    { href: '/dashboard/opportunities', label: 'Browse Opportunities', icon: Lightbulb, desc: 'Find matching gigs and commissions' },
    { href: '/dashboard/advisor', label: 'Ask AI Advisor', icon: MessageSquare, desc: 'Get strategic advice on pricing, grants, and outreach' },
    { href: '/dashboard/email-builder', label: 'Build Outreach Email', icon: Mail, desc: 'Draft personalized emails in seconds' },
    { href: '/dashboard/portfolio', label: 'Add to Portfolio', icon: FolderOpen, desc: 'Document work and generate proposals' },
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Welcome back, {profile.artist_name}</h1>
        <p className="text-slate-400 mt-1">{profile.location} · {profile.primary_revenue_goal}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {(profile.art_types as string[]).map(t => (
            <Badge key={t} className="bg-purple-900 text-purple-200 border-purple-700">{t}</Badge>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <Icon className={`h-8 w-8 ${color} mb-2`} />
              <div className="text-3xl font-bold text-white">{value}</div>
              <div className="text-sm text-slate-400">{label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick actions */}
      <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quickActions.map(({ href, label, icon: Icon, desc }) => (
          <Link key={href} href={href}>
            <Card className="bg-slate-900 border-slate-800 hover:border-purple-600 transition-colors cursor-pointer">
              <CardHeader className="pb-2">
                <CardTitle className="text-white flex items-center gap-2">
                  <Icon className="h-5 w-5 text-purple-400" />
                  {label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-slate-400">{desc}</CardDescription>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
