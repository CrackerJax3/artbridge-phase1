'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent } from '@/components/ui/card'
import { Send, Bot, User, Loader2 } from 'lucide-react'
import type { ArtistProfile, Opportunity, ChatMessage } from '@/lib/supabase/types'
import { toast } from 'sonner'

const QUICK_PROMPTS = [
  'How should I price my commissions?',
  'What grants should I apply for?',
  'How do I approach brand partnerships?',
  'Help me with my artist statement',
  'What opportunities match my profile best?',
  'How do I negotiate licensing deals?',
  'Tips for growing my collector base?',
  'How do I cold-email art directors?',
]

export default function AdvisorClient({ profile, opportunities }: { profile: ArtistProfile; opportunities: Opportunity[] }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return
    const userMsg: ChatMessage = { role: 'user', content: text }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          profile,
          opportunities,
        }),
      })
      if (!res.ok) throw new Error('API error')
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.message }])
    } catch {
      toast.error('Failed to get response. Check your API key.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8 h-screen flex flex-col">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">AI Advisor</h1>
        <p className="text-slate-400 mt-1">Your personal art career strategist</p>
      </div>

      {/* Quick prompts */}
      <div className="flex flex-wrap gap-2 mb-4">
        {QUICK_PROMPTS.map(p => (
          <Button
            key={p}
            variant="outline"
            size="sm"
            onClick={() => sendMessage(p)}
            disabled={loading}
            className="border-slate-700 text-slate-300 hover:text-white hover:border-purple-500 text-xs"
          >
            {p}
          </Button>
        ))}
      </div>

      {/* Chat area */}
      <Card className="flex-1 bg-slate-900 border-slate-800 flex flex-col overflow-hidden">
        <ScrollArea className="flex-1 p-4">
          {messages.length === 0 && (
            <div className="text-center py-16">
              <Bot className="h-12 w-12 text-purple-400 mx-auto mb-4" />
              <p className="text-white font-medium">Ask me anything about your art career</p>
              <p className="text-slate-400 text-sm mt-2">I know your profile, art types, and available opportunities</p>
            </div>
          )}
          <div className="space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center flex-shrink-0">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                  msg.role === 'user'
                    ? 'bg-purple-600 text-white rounded-br-sm'
                    : 'bg-slate-800 text-slate-100 rounded-bl-sm'
                }`}>
                  <pre className="whitespace-pre-wrap font-sans">{msg.content}</pre>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">
                    <User className="h-4 w-4 text-white" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                <div className="bg-slate-800 rounded-2xl rounded-bl-sm px-4 py-3">
                  <Loader2 className="h-4 w-4 text-purple-400 animate-spin" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>
        <div className="p-4 border-t border-slate-800 flex gap-3">
          <Textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                sendMessage(input)
              }
            }}
            placeholder="Ask about pricing, grants, outreach strategies..."
            className="bg-slate-800 border-slate-700 text-white resize-none min-h-[44px] max-h-[120px]"
          />
          <Button
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            className="bg-purple-600 hover:bg-purple-700 self-end"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  )
}
