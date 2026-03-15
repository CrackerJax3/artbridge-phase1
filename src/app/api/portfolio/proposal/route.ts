import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  const { profile, item } = await req.json()

  const prompt = `You are an expert art writer. Expand the following artwork details into a full, professional artist proposal or exhibition statement.

Artist: ${profile.artist_name}
Art Types: ${(profile.art_types as string[]).join(', ')}
Bio: ${profile.bio}

Artwork:
Title: ${item.title}
Description: ${item.description}
Dimensions/Medium: ${item.dimensions_medium}
Year: ${item.year}

Write a professional proposal (300-400 words) that includes:
1. A compelling opening statement about the work
2. Conceptual context and artistic intent
3. Technical description of the medium and process
4. Cultural/social relevance or significance
5. How this fits within the artist's broader practice
6. A closing statement about exhibition or placement potential

Write in third person. Use sophisticated, gallery-appropriate language.`

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 800,
    messages: [{ role: 'user', content: prompt }],
  })

  const proposal = response.content[0].type === 'text' ? response.content[0].text : ''
  return NextResponse.json({ proposal })
}
