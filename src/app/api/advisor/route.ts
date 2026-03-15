import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  const { messages, profile, opportunities } = await req.json()

  const systemPrompt = `You are ArtBridge AI Advisor, a specialized career strategist for visual artists. You help artists monetize their work through brand partnerships, grants, commissions, licensing, gallery sales, and public art.

ARTIST PROFILE:
- Name: ${profile.artist_name}
- Location: ${profile.location}
- Bio: ${profile.bio}
- Art Types: ${(profile.art_types as string[]).join(', ')}
- Primary Revenue Goal: ${profile.primary_revenue_goal}

AVAILABLE OPPORTUNITIES IN THE SYSTEM:
${opportunities.map((o: { type: string; company: string; budget_range: string; description: string; tags: string[]; art_type_fit: string[] }) =>
  `- ${o.company} (${o.type}): ${o.description} | Budget: ${o.budget_range} | Fits: ${o.art_type_fit.join(', ')}`
).join('\n')}

Your role:
1. Give specific, actionable advice tailored to this artist's profile and art types
2. Reference specific opportunities when relevant
3. Help with pricing strategy, grant applications, brand outreach, portfolio presentation, and business development
4. Be encouraging but realistic
5. Format responses clearly with bullet points or numbered lists when appropriate
6. Keep responses focused and practical (not too long)`

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    system: systemPrompt,
    messages: messages.map((m: { role: string; content: string }) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
  })

  const message = response.content[0].type === 'text' ? response.content[0].text : ''
  return NextResponse.json({ message })
}
