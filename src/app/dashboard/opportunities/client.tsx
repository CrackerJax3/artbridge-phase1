'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, DollarSign, Building2, Tag } from 'lucide-react'
import type { ArtistProfile, Opportunity } from '@/lib/supabase/types'

interface Props {
  profile: ArtistProfile
  opportunities: Opportunity[]
}

function calcMatch(artistTypes: string[], oppTypes: string[]): number {
  if (!artistTypes.length || !oppTypes.length) return 0
  const overlap = artistTypes.filter(t => oppTypes.includes(t)).length
  return Math.round((overlap / Math.max(artistTypes.length, oppTypes.length)) * 100)
}

export default function OpportunitiesClient({ profile, opportunities }: Props) {
  const [search, setSearch] = useState('')
  const [tagFilter, setTagFilter] = useState('')

  const allTags = useMemo(() => {
    const tags = new Set<string>()
    opportunities.forEach(o => o.tags.forEach(t => tags.add(t)))
    return Array.from(tags).sort()
  }, [opportunities])

  const scored = useMemo(() => {
    return opportunities
      .map(o => ({ ...o, score: calcMatch(profile.art_types as string[], o.art_type_fit as string[]) }))
      .sort((a, b) => b.score - a.score)
  }, [opportunities, profile.art_types])

  const filtered = useMemo(() => {
    return scored.filter(o => {
      const matchesSearch = !search ||
        o.company.toLowerCase().includes(search.toLowerCase()) ||
        o.description.toLowerCase().includes(search.toLowerCase()) ||
        o.type.toLowerCase().includes(search.toLowerCase())
      const matchesTag = !tagFilter || o.tags.includes(tagFilter)
      return matchesSearch && matchesTag
    })
  }, [scored, search, tagFilter])

  function getScoreColor(score: number) {
    if (score >= 70) return 'bg-green-900 text-green-300 border-green-700'
    if (score >= 40) return 'bg-yellow-900 text-yellow-300 border-yellow-700'
    return 'bg-slate-800 text-slate-400 border-slate-700'
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">Opportunities</h1>
        <p className="text-slate-400 mt-1">Ranked by match with your art types</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search opportunities..."
            className="pl-9 bg-slate-900 border-slate-700 text-white"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={tagFilter === '' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTagFilter('')}
            className={tagFilter === '' ? 'bg-purple-600' : 'border-slate-700 text-slate-400'}
          >
            All
          </Button>
          {allTags.map(tag => (
            <Button
              key={tag}
              variant={tagFilter === tag ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTagFilter(tagFilter === tag ? '' : tag)}
              className={tagFilter === tag ? 'bg-purple-600' : 'border-slate-700 text-slate-400 hover:text-white'}
            >
              {tag}
            </Button>
          ))}
        </div>
      </div>

      {/* Opportunity cards */}
      <div className="space-y-4">
        {filtered.map(opp => (
          <Card key={opp.id} className={`bg-slate-900 border-slate-800 ${opp.score >= 50 ? 'border-l-4 border-l-purple-500' : ''}`}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-slate-400" />
                    {opp.company}
                    <Badge variant="outline" className="text-xs border-slate-600 text-slate-400">{opp.type}</Badge>
                  </CardTitle>
                  <CardDescription className="flex items-center gap-1 mt-1 text-green-400">
                    <DollarSign className="h-3 w-3" />
                    {opp.budget_range}
                  </CardDescription>
                </div>
                <div className={`text-sm font-bold px-3 py-1 rounded-full border ${getScoreColor(opp.score)}`}>
                  {opp.score}% match
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-slate-300 text-sm mb-3">{opp.description}</p>
              <div className="flex flex-wrap gap-2">
                {(opp.art_type_fit as string[]).map(t => (
                  <Badge
                    key={t}
                    className={`text-xs ${(profile.art_types as string[]).includes(t) ? 'bg-purple-900 text-purple-200 border-purple-700' : 'bg-slate-800 text-slate-400'}`}
                  >
                    {t}
                  </Badge>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {opp.tags.map(tag => (
                  <Badge key={tag} variant="outline" className="text-xs border-slate-700 text-slate-500">
                    <Tag className="h-2 w-2 mr-1" />
                    {tag}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
