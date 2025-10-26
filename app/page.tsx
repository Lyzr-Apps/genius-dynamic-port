'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, FileText, Loader2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export default function CVChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input.trim(),
          agent_id: '68fe1a6a058210757bf64447'
        })
      })

      const data = await response.json()

      if (data.success) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: typeof data.response === 'string'
            ? data.response
            : data.response?.answer ?? data.response?.result ?? 'No answer available',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, assistantMessage])
      } else {
        setError(data.error || 'Failed to get response from agent')
      }
    } catch (err) {
      console.error(err)
      setError('An error occurred while processing your request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 py-4 px-6">
        <h1 className="text-2xl font-semibold text-gray-900 text-center">
          Ask anything about Aditya Gupta&apos;s CV
        </h1>
      </header>

      {/* Document Chip */}
      <div className="bg-white px-6 py-3 border-b border-gray-200">
        <Badge variant="outline" className="gap-2 px-3 py-1.5">
          <FileText className="w-4 h-4 text-gray-600" />
          <span className="text-sm text-gray-700">AdityaGupta_CV.pdf</span>
        </Badge>
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 py-6">
        <Card className="flex-1 border border-gray-300 bg-white shadow-sm overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 p-6" ref={scrollRef}>
            {messages.length === 0 && (
              <div className="flex items-center justify-center h-full text-gray-500">
                <p className="text-center">
                  Start a conversation by asking a question about the CV
                </p>
              </div>
            )}

            <div className="space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[75%] rounded-lg px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900 border border-gray-200'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                      {msg.content}
                    </p>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 border border-gray-200 rounded-lg px-4 py-3 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-gray-600" />
                    <span className="text-sm text-gray-600">Analyzing CV...</span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </Card>

        {/* Error Display */}
        {error && (
          <Alert variant="destructive" className="mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Input Bar */}
        <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question about the CV..."
            disabled={loading}
            className="flex-1 bg-white border-gray-300 text-gray-900 placeholder:text-gray-500"
          />
          <Button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </form>
      </div>

      {/* Footer Spacing */}
      <div className="h-6"></div>
    </div>
  )
}
