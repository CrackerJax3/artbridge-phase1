'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Plus, Wand2, Loader2, ImageIcon } from 'lucide-react'
import type { ArtistProfile, PortfolioItem } from '@/lib/supabase/types'
import { toast } from 'sonner'
import PortfolioPDFExport from './pdf-export'

interface Props {
  profile: ArtistProfile
  initialItems: PortfolioItem[]
  userId: string
}

const emptyForm = {
  title: '',
  description: '',
  dimensions_medium: '',
  year: new Date().getFullYear(),
  image_url: '',
}

export default function PortfolioClient({ profile, initialItems, userId }: Props) {
  const [items, setItems] = useState(initialItems)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [generatingProposal, setGeneratingProposal] = useState<string | null>(null)

  async function saveItem() {
    if (!form.title) { toast.error('Title is required'); return }
    setSaving(true)
    const supabase = createClient()
    const { data, error } = await supabase
      .from('portfolio_items')
      .insert({ ...form, user_id: userId })
      .select()
      .single()

    if (error) {
      toast.error('Failed to save: ' + error.message)
    } else {
      setItems(prev => [data, ...prev])
      setForm(emptyForm)
      setOpen(false)
      toast.success('Portfolio item saved!')
    }
    setSaving(false)
  }

  async function generateProposal(item: PortfolioItem) {
    setGeneratingProposal(item.id)
    try {
      const res = await fetch('/api/portfolio/proposal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, item }),
      })
      const data = await res.json()
      const supabase = createClient()
      await supabase
        .from('portfolio_items')
        .update({ ai_proposal: data.proposal })
        .eq('id', item.id)
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, ai_proposal: data.proposal } : i))
      toast.success('Proposal generated!')
    } catch {
      toast.error('Failed to generate proposal')
    }
    setGeneratingProposal(null)
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Portfolio</h1>
          <p className="text-slate-400 mt-1">Document your work and generate professional proposals</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-purple-600 hover:bg-purple-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Work
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-lg">
            <DialogHeader>
              <DialogTitle>Add Portfolio Item</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input
                  value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  className="bg-slate-800 border-slate-700 text-white"
                  placeholder="Artwork title"
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  className="bg-slate-800 border-slate-700 text-white"
                  placeholder="Describe the work, concept, story..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Dimensions / Medium</Label>
                  <Input
                    value={form.dimensions_medium}
                    onChange={e => setForm(p => ({ ...p, dimensions_medium: e.target.value }))}
                    className="bg-slate-800 border-slate-700 text-white"
                    placeholder='24"x36", Oil on canvas'
                  />
                </div>
                <div className="space-y-2">
                  <Label>Year</Label>
                  <Input
                    type="number"
                    value={form.year}
                    onChange={e => setForm(p => ({ ...p, year: parseInt(e.target.value) }))}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Image URL</Label>
                <Input
                  value={form.image_url}
                  onChange={e => setForm(p => ({ ...p, image_url: e.target.value }))}
                  className="bg-slate-800 border-slate-700 text-white"
                  placeholder="https://..."
                />
              </div>
              <Button onClick={saveItem} disabled={saving} className="w-full bg-purple-600 hover:bg-purple-700">
                {saving ? 'Saving...' : 'Save Item'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20">
          <ImageIcon className="h-16 w-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No portfolio items yet. Add your first work!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {items.map(item => (
            <Card key={item.id} className="bg-slate-900 border-slate-800">
              {item.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image_url} alt={item.title} className="w-full h-48 object-cover rounded-t-lg" />
              )}
              {!item.image_url && (
                <div className="w-full h-48 bg-slate-800 rounded-t-lg flex items-center justify-center">
                  <ImageIcon className="h-12 w-12 text-slate-600" />
                </div>
              )}
              <CardHeader className="pb-2">
                <CardTitle className="text-white text-lg">{item.title}</CardTitle>
                <div className="flex gap-2">
                  {item.year && <Badge className="bg-slate-800 text-slate-300 text-xs">{item.year}</Badge>}
                  {item.dimensions_medium && <Badge className="bg-slate-800 text-slate-300 text-xs">{item.dimensions_medium}</Badge>}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {item.description && <p className="text-slate-400 text-sm">{item.description}</p>}
                {item.ai_proposal ? (
                  <div className="space-y-2">
                    <details className="group">
                      <summary className="text-purple-400 text-sm cursor-pointer hover:text-purple-300">View AI Proposal</summary>
                      <p className="text-slate-300 text-xs mt-2 whitespace-pre-wrap">{item.ai_proposal}</p>
                    </details>
                    <PortfolioPDFExport item={item} profile={profile} />
                  </div>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => generateProposal(item)}
                    disabled={generatingProposal === item.id}
                    className="w-full bg-purple-600 hover:bg-purple-700"
                  >
                    {generatingProposal === item.id
                      ? <><Loader2 className="h-3 w-3 mr-2 animate-spin" />Generating...</>
                      : <><Wand2 className="h-3 w-3 mr-2" />Generate Proposal</>
                    }
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
