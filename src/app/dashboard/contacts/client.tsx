'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, Mail, Building2 } from 'lucide-react'
import type { Contact } from '@/lib/supabase/types'

export default function ContactsClient({ contacts }: { contacts: Contact[] }) {
  const [search, setSearch] = useState('')
  const [industryFilter, setIndustryFilter] = useState('')

  const industries = useMemo(() => [...new Set(contacts.map(c => c.industry))].sort(), [contacts])

  const filtered = useMemo(() => {
    return contacts.filter(c => {
      const matchesSearch = !search ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.company.toLowerCase().includes(search.toLowerCase()) ||
        c.role.toLowerCase().includes(search.toLowerCase())
      const matchesIndustry = !industryFilter || c.industry === industryFilter
      return matchesSearch && matchesIndustry
    })
  }, [contacts, search, industryFilter])

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">Contacts</h1>
        <p className="text-slate-400 mt-1">{contacts.length} industry contacts ready to connect with</p>
      </div>

      {/* Filters */}
      <div className="space-y-3 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, company, or role..."
            className="pl-9 bg-slate-900 border-slate-700 text-white"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="text-slate-400 text-sm self-center">Industry:</span>
          <Button
            variant={industryFilter === '' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setIndustryFilter('')}
            className={industryFilter === '' ? 'bg-purple-600' : 'border-slate-700 text-slate-400'}
          >
            All
          </Button>
          {industries.map(ind => (
            <Button
              key={ind}
              variant={industryFilter === ind ? 'default' : 'outline'}
              size="sm"
              onClick={() => setIndustryFilter(industryFilter === ind ? '' : ind)}
              className={industryFilter === ind ? 'bg-purple-600' : 'border-slate-700 text-slate-400 hover:text-white'}
            >
              {ind}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(contact => (
          <Card key={contact.id} className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-colors">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-full bg-purple-800 flex items-center justify-center text-white font-bold text-sm">
                  {contact.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <Badge variant="outline" className="border-slate-700 text-slate-400 text-xs">{contact.industry}</Badge>
              </div>
              <h3 className="text-white font-semibold">{contact.name}</h3>
              <p className="text-purple-300 text-sm">{contact.role}</p>
              <p className="text-slate-400 text-sm flex items-center gap-1 mt-1">
                <Building2 className="h-3 w-3" />
                {contact.company}
              </p>
              <p className="text-slate-500 text-xs flex items-center gap-1 mt-2">
                <Mail className="h-3 w-3" />
                {contact.email}
              </p>
              {contact.notes && (
                <p className="text-slate-500 text-xs mt-3 border-t border-slate-800 pt-3 italic">
                  {contact.notes}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
