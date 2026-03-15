'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Wand2, Download, Send, Loader2, CheckCircle2 } from 'lucide-react'
import type { ArtistProfile, Opportunity, Contact } from '@/lib/supabase/types'
import { toast } from 'sonner'

export default function EmailBuilderClient({
  profile, opportunities, contacts
}: {
  profile: ArtistProfile
  opportunities: Opportunity[]
  contacts: Contact[]
}) {
  const [selectedOpp, setSelectedOpp] = useState<string>('')
  const [emailText, setEmailText] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedContacts, setSelectedContacts] = useState<string[]>([])
  const [sentContacts, setSentContacts] = useState<string[]>([])
  const [sending, setSending] = useState(false)
  const [industryFilter, setIndustryFilter] = useState('')

  const industries = [...new Set(contacts.map(c => c.industry))].sort()
  const filteredContacts = industryFilter
    ? contacts.filter(c => c.industry === industryFilter)
    : contacts

  async function generateEmail() {
    if (!selectedOpp) { toast.error('Select an opportunity first'); return }
    setLoading(true)
    const opp = opportunities.find(o => o.id === selectedOpp)
    try {
      const res = await fetch('/api/email-builder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, opportunity: opp }),
      })
      const data = await res.json()
      setEmailText(data.email)
    } catch {
      toast.error('Failed to generate email')
    }
    setLoading(false)
  }

  function insertVariable(variable: string) {
    setEmailText(prev => prev + variable)
  }

  function downloadEmail() {
    const blob = new Blob([emailText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'outreach_email.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  async function simulateSend() {
    if (selectedContacts.length === 0) { toast.error('Select at least one contact'); return }
    setSending(true)
    for (const contactId of selectedContacts) {
      await new Promise(r => setTimeout(r, 600))
      setSentContacts(prev => [...prev, contactId])
    }
    setSending(false)
    toast.success(`Sent to ${selectedContacts.length} contact(s)`)
  }

  function toggleContact(id: string) {
    setSelectedContacts(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">Email Builder</h1>
        <p className="text-slate-400 mt-1">Generate personalized outreach emails with AI</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: generator */}
        <div className="space-y-4">
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white text-lg">Generate Email</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-300">Select Opportunity</Label>
                <Select onValueChange={setSelectedOpp}>
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                    <SelectValue placeholder="Choose an opportunity..." />
                  </SelectTrigger>
                  <SelectContent>
                    {opportunities.map(o => (
                      <SelectItem key={o.id} value={o.id}>{o.company} — {o.type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={generateEmail}
                disabled={loading || !selectedOpp}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Wand2 className="h-4 w-4 mr-2" />}
                Generate with AI
              </Button>

              {emailText && (
                <>
                  <div className="space-y-2">
                    <Label className="text-slate-300">Insert Variables</Label>
                    <div className="flex flex-wrap gap-2">
                      {['[Name]', '[Company]', profile.artist_name, ...(profile.art_types as string[]).slice(0, 2)].map(v => (
                        <Button
                          key={v}
                          variant="outline"
                          size="sm"
                          onClick={() => insertVariable(v)}
                          className="border-slate-700 text-slate-300 text-xs hover:bg-slate-800"
                        >
                          {v}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <Textarea
                    value={emailText}
                    onChange={e => setEmailText(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-white min-h-[300px] font-mono text-sm"
                  />
                  <Button onClick={downloadEmail} variant="outline" className="w-full border-slate-700 text-slate-300">
                    <Download className="h-4 w-4 mr-2" />
                    Export as .txt
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: contacts */}
        <div className="space-y-4">
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-white text-lg">Send to Contacts</CardTitle>
              <Badge className="bg-purple-900 text-purple-200">{selectedContacts.length} selected</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select onValueChange={v => setIndustryFilter(v === 'all' ? '' : v)}>
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                  <SelectValue placeholder="Filter by industry..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Industries</SelectItem>
                  {industries.map(ind => (
                    <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {filteredContacts.map(contact => (
                  <div
                    key={contact.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedContacts.includes(contact.id)
                        ? 'border-purple-500 bg-purple-900/20'
                        : 'border-slate-700 bg-slate-800 hover:border-slate-600'
                    }`}
                    onClick={() => toggleContact(contact.id)}
                  >
                    <Checkbox
                      checked={selectedContacts.includes(contact.id)}
                      onCheckedChange={() => toggleContact(contact.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-white text-sm font-medium">{contact.name}</span>
                        {sentContacts.includes(contact.id) && (
                          <CheckCircle2 className="h-4 w-4 text-green-400" />
                        )}
                      </div>
                      <span className="text-slate-400 text-xs">{contact.role} · {contact.company}</span>
                    </div>
                    <Badge variant="outline" className="border-slate-600 text-slate-500 text-xs shrink-0">
                      {contact.industry}
                    </Badge>
                  </div>
                ))}
              </div>

              <Button
                onClick={simulateSend}
                disabled={sending || selectedContacts.length === 0 || !emailText}
                className="w-full bg-green-700 hover:bg-green-600"
              >
                {sending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
                {sending ? 'Sending...' : `Send to ${selectedContacts.length} contact(s)`}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
