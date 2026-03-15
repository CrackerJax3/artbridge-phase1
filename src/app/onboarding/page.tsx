'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import type { ArtType, RevenueGoal } from '@/lib/supabase/types'

const ART_TYPES: ArtType[] = [
  'Sculpture', 'Painting', 'Photography', 'Mural', 'Street Art',
  'Installation', 'Digital Art', 'Illustration', 'Textile',
  'Mixed Media', 'Print', 'Video Art'
]

const REVENUE_GOALS: RevenueGoal[] = [
  'Commission Work', 'Brand Partnerships', 'Gallery Sales',
  'Grants & Residencies', 'Licensing', 'Teaching & Workshops',
  'Public Art Commissions'
]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    artist_name: '',
    bio: '',
    location: '',
    art_types: [] as ArtType[],
    primary_revenue_goal: '' as RevenueGoal | '',
  })

  function toggleArtType(type: ArtType) {
    setFormData(prev => ({
      ...prev,
      art_types: prev.art_types.includes(type)
        ? prev.art_types.filter(t => t !== type)
        : [...prev.art_types, type]
    }))
  }

  async function handleSubmit() {
    if (!formData.artist_name || !formData.primary_revenue_goal || formData.art_types.length === 0) {
      toast.error('Please fill in all required fields and select at least one art type.')
      return
    }
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { error } = await supabase.from('artist_profiles').upsert({
      user_id: user.id,
      artist_name: formData.artist_name,
      bio: formData.bio,
      location: formData.location,
      art_types: formData.art_types,
      primary_revenue_goal: formData.primary_revenue_goal,
    })

    if (error) {
      toast.error('Failed to save profile: ' + error.message)
    } else {
      toast.success('Profile created! Welcome to ArtBridge.')
      router.push('/dashboard')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white">ArtBridge</h1>
          <p className="text-purple-300 mt-2">Let&apos;s set up your artist profile</p>
          <div className="flex justify-center gap-2 mt-4">
            {[1, 2, 3].map(s => (
              <div key={s} className={`h-2 w-8 rounded-full ${step >= s ? 'bg-purple-400' : 'bg-white/20'}`} />
            ))}
          </div>
        </div>

        <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
          {step === 1 && (
            <>
              <CardHeader>
                <CardTitle className="text-white">Basic Info</CardTitle>
                <CardDescription className="text-purple-200">Tell us about yourself</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-white">Artist Name *</Label>
                  <Input
                    id="name"
                    value={formData.artist_name}
                    onChange={e => setFormData(p => ({ ...p, artist_name: e.target.value }))}
                    placeholder="Your professional name or studio name"
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio" className="text-white">Bio</Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={e => setFormData(p => ({ ...p, bio: e.target.value }))}
                    placeholder="Tell us about your work, influences, and style..."
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40 min-h-[100px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location" className="text-white">Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={e => setFormData(p => ({ ...p, location: e.target.value }))}
                    placeholder="City, State"
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
                <Button
                  className="w-full bg-purple-600 hover:bg-purple-700"
                  onClick={() => formData.artist_name ? setStep(2) : toast.error('Artist name is required')}
                >
                  Next
                </Button>
              </CardContent>
            </>
          )}

          {step === 2 && (
            <>
              <CardHeader>
                <CardTitle className="text-white">Art Types</CardTitle>
                <CardDescription className="text-purple-200">Select all that apply to your practice</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {ART_TYPES.map(type => (
                    <div
                      key={type}
                      onClick={() => toggleArtType(type)}
                      className={`cursor-pointer rounded-lg border p-3 text-center text-sm font-medium transition-all ${
                        formData.art_types.includes(type)
                          ? 'bg-purple-600 border-purple-400 text-white'
                          : 'bg-white/5 border-white/20 text-white/70 hover:border-white/40'
                      }`}
                    >
                      {type}
                    </div>
                  ))}
                </div>
                {formData.art_types.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <span className="text-purple-200 text-sm">Selected:</span>
                    {formData.art_types.map(t => (
                      <Badge key={t} variant="secondary" className="bg-purple-800 text-purple-100">{t}</Badge>
                    ))}
                  </div>
                )}
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(1)} className="flex-1 border-white/20 text-white hover:bg-white/10">Back</Button>
                  <Button
                    className="flex-1 bg-purple-600 hover:bg-purple-700"
                    onClick={() => formData.art_types.length > 0 ? setStep(3) : toast.error('Select at least one art type')}
                  >
                    Next
                  </Button>
                </div>
              </CardContent>
            </>
          )}

          {step === 3 && (
            <>
              <CardHeader>
                <CardTitle className="text-white">Revenue Goal</CardTitle>
                <CardDescription className="text-purple-200">What&apos;s your primary monetization focus?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-white">Primary Revenue Goal *</Label>
                  <Select onValueChange={v => setFormData(p => ({ ...p, primary_revenue_goal: v as RevenueGoal }))}>
                    <SelectTrigger className="bg-white/10 border-white/20 text-white">
                      <SelectValue placeholder="Select your main goal..." />
                    </SelectTrigger>
                    <SelectContent>
                      {REVENUE_GOALS.map(goal => (
                        <SelectItem key={goal} value={goal}>{goal}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(2)} className="flex-1 border-white/20 text-white hover:bg-white/10">Back</Button>
                  <Button
                    className="flex-1 bg-purple-600 hover:bg-purple-700"
                    onClick={handleSubmit}
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Complete Setup'}
                  </Button>
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
