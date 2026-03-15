import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  const { profile, opportunity } = await req.json()

  const prompt = `Write a professional outreach email from artist ${profile.artist_name} to ${opportunity.company} about their ${opportunity.type} opportunity.

Artist details:
- Name: ${profile.artist_name}
- Location: ${profile.location}
- Art types: ${(profile.art_types as string[]).join(', ')}
- Bio: ${profile.bio}

Opportunity details:
- Company: ${opportunity.company}
- Type: ${opportunity.type}
- Budget: ${opportunity.budget_range}
- Description: ${opportunity.description}

Write a compelling, personalized outreach email. Include:
1. A strong subject line (on its own line prefixed with "Subject:")
2. Professional greeting
3. Brief intro mentioning specific work and art types
4. Why this specific opportunity is a great fit
5. Call to action
6. Professional sign-off

Keep it concise (under 250 words). Use a warm but professional tone.`

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 600,
    messages: [{ role: 'user', content: prompt }],
  })

  const email = response.content[0].type === 'text' ? response.content[0].text : ''
  return NextResponse.json({ email })
}
