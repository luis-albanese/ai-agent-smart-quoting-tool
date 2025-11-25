"use client"

import type React from "react"

import { useChat } from "@ai-sdk/react"
import { type UIMessage } from "ai"
import { useEffect, useRef, useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Send, Loader2, Sparkles, Mic, MicOff, Upload } from "lucide-react"
import type { ChatConfig, TokenMetrics } from "./token-calculator-chat"
import { cn } from "@/lib/utils"

interface ChatInterfaceProps {
  config: ChatConfig
  onMetricsUpdate: (metrics: TokenMetrics) => void
  currentMetrics: TokenMetrics
  onMessagesChange?: (messages: UIMessage[]) => void
  resetSignal?: number
}

export function ChatInterface({ config, onMetricsUpdate, currentMetrics, onMessagesChange, resetSignal }: ChatInterfaceProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [isTranscribing, setIsTranscribing] = useState(false)

  const [messages, setMessages] = useState<UIMessage[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    console.log("[Chat] Sending message with config:", {
      systemPrompt: config.systemPrompt,
      model: config.model,
      temperature: config.temperature,
      message: input
    })

    setIsLoading(true)
    
    // Add user message
    const userMessage: UIMessage = {
      id: Date.now().toString(),
      role: "user",
      parts: [{ type: "text", text: input }],
    }
    
    setMessages(prev => [...prev, userMessage])
    const currentInput = input
    setInput("")

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          systemPrompt: config.systemPrompt,
          model: config.model,
          temperature: config.temperature,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to send message")
      }

      // Get the response as JSON
      const jsonResponse = await response.json()
      console.log("[Chat] JSON response:", jsonResponse)
      
      // Extract the assistant message
      const assistantMessage = jsonResponse.content || jsonResponse.text || "No response received"
      console.log("[Chat] Assistant message:", assistantMessage)
      
      // Add assistant message
      const assistantMessageObj: UIMessage = {
        id: Date.now().toString() + "_assistant",
        role: "assistant",
        parts: [{ type: "text", text: assistantMessage }],
      }
      
      setMessages(prev => [...prev, assistantMessageObj])

      // Use metrics from server response
      const usage = jsonResponse.usage
      if (usage) {
        console.log(`[Chat] Server metrics: ${usage.promptTokens} input + ${usage.completionTokens} output = $${usage.cost.toFixed(6)}`)
        
        const chatCost = usage.cost

        console.log(`[Chat] Chat cost (this turn): $${chatCost.toFixed(6)}`)

        onMetricsUpdate({
          promptTokens: currentMetrics.promptTokens + usage.promptTokens,
          completionTokens: currentMetrics.completionTokens + usage.completionTokens,
          totalTokens: currentMetrics.totalTokens + usage.totalTokens,
          estimatedCost: currentMetrics.estimatedCost + chatCost,
        })
      } else {
        // Fallback to manual calculation
        const MODEL_COSTS = {
          "gpt-4o-mini": { input: 0.15, output: 0.6 },
          "gpt-4o": { input: 2.5, output: 10 },
          "gpt-4-turbo": { input: 10, output: 30 },
          "gpt-4": { input: 30, output: 60 },
          "gpt-3.5-turbo": { input: 0.5, output: 1.5 },
        }
        
        const costs = MODEL_COSTS[config.model as keyof typeof MODEL_COSTS] || MODEL_COSTS["gpt-4o-mini"]
        
        const inputTokens = Math.ceil((config.systemPrompt.length + currentInput.length) / 3.5)
        const outputTokens = Math.ceil(assistantMessage.length / 3.5)
        const totalTokens = inputTokens + outputTokens
        
        const inputCost = (inputTokens / 1_000_000) * costs.input
        const outputCost = (outputTokens / 1_000_000) * costs.output
        const chatCost = inputCost + outputCost

        console.log(`[Chat] Manual metrics (text message): ${inputTokens} input + ${outputTokens} output => Chat: $${chatCost.toFixed(6)}`)

        onMetricsUpdate({
          promptTokens: currentMetrics.promptTokens + inputTokens,
          completionTokens: currentMetrics.completionTokens + outputTokens,
          totalTokens: currentMetrics.totalTokens + totalTokens,
          estimatedCost: currentMetrics.estimatedCost + chatCost,
        })
      }

    } catch (error) {
      console.error("[Chat] Error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  useEffect(() => {
    if (onMessagesChange) onMessagesChange(messages)
  }, [messages, onMessagesChange])

  useEffect(() => {
    setMessages([])
    setInput("")
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
    }
  }, [resetSignal])

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    handleSubmit(e)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      const form = e.currentTarget.form
      if (form) {
        form.requestSubmit()
      }
    }
  }

  const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const target = e.currentTarget
    target.style.height = "auto"
    target.style.height = `${Math.min(target.scrollHeight, 150)}px`
  }

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) {
      console.log("[Chat] No file selected")
      return
    }

    console.log("[Chat] Starting audio transcription for file:", file.name, "Size:", file.size)
    setIsTranscribing(true)
    
    try {
      const formData = new FormData()
      formData.append("audio", file)

      console.log("[Chat] Sending audio to /api/transcribe")
      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      })

      console.log("[Chat] Transcription response status:", response.status)
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error("[Chat] Transcription failed:", errorText)
        throw new Error(`Error transcribing audio: ${response.status}`)
      }

      const result = await response.json()
      console.log("[Chat] Transcription result:", result)
      
      const { text, cost } = result
      
      if (!text) {
        console.error("[Chat] No text returned from transcription")
        throw new Error("No text returned from transcription")
      }
      
      console.log("[Chat] Transcribed text:", text)
      console.log("[Chat] Transcription cost:", cost)
      
      // Update input state with transcribed text
      setInput(text)
      
      // Update textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto"
        textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`
      }

      // Add Whisper transcription cost cumulatively
      onMetricsUpdate({
        promptTokens: currentMetrics.promptTokens,
        completionTokens: currentMetrics.completionTokens,
        totalTokens: currentMetrics.totalTokens,
        estimatedCost: currentMetrics.estimatedCost + cost,
      })
      
      console.log(`[Chat] Whisper transcription cost: $${cost.toFixed(6)}`)
      
      console.log("[Chat] Audio transcription completed successfully")
    } catch (error) {
      console.error("[Chat] Error transcribing audio:", error)
      alert(`Error transcribiendo audio: ${error instanceof Error ? error.message : 'Error desconocido'}`)
    } finally {
      setIsTranscribing(false)
      // Clear the file input to allow selecting the same file again
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const startRecording = () => {
    // This would implement actual recording functionality
    // For now, we'll just show the recording state
    setIsRecording(true)
  }

  const stopRecording = () => {
    setIsRecording(false)
    // In a real implementation, this would stop recording and process the audio
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center space-y-3 max-w-md">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-2">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-semibold">Cotizador de Tokens</h2>
              <p className="text-muted-foreground text-balance">
                Envía un mensaje para comenzar. Verás el cálculo de tokens y costos en tiempo real.
              </p>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-border bg-card p-3">
        <form onSubmit={onSubmit} className="max-w-3xl mx-auto">
          <div className="flex gap-3 items-end">
            <Textarea
              ref={textareaRef}
              value={input}
              placeholder="Escribe tu mensaje..."
              disabled={isLoading || isTranscribing}
              onKeyDown={handleKeyDown}
              onChange={handleInputChange}
              onInput={handleInput}
              className="min-h-[48px] max-h-[150px] resize-none"
              rows={1}
            />
            
            {/* Audio Upload Button */}
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={isLoading || isTranscribing}
              onClick={() => fileInputRef.current?.click()}
              className="h-[48px] w-[48px] shrink-0"
            >
              {isTranscribing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            </Button>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleAudioUpload}
              className="hidden"
            />

            <Button
              type="submit"
              size="icon"
              disabled={isLoading || isTranscribing}
              className="h-[48px] w-[48px] shrink-0"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
          <div className="flex justify-between items-center mt-2">
            <p className="text-xs text-muted-foreground">
              Presiona Enter para enviar, Shift + Enter para nueva línea
            </p>
            {isTranscribing && (
              <p className="text-xs text-primary">
                Transcribiendo audio...
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

function MessageBubble({ message }: { message: UIMessage }) {
  const isUser = message.role === "user"

  return (
    <div className={cn("flex gap-3", isUser && "flex-row-reverse")}>
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-full text-sm font-medium",
          isUser ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
        )}
      >
        {isUser ? "TÚ" : "AI"}
      </div>
      <div
        className={cn(
          "flex-1 space-y-2 overflow-hidden rounded-lg px-4 py-3",
          isUser ? "bg-primary text-primary-foreground" : "bg-muted",
        )}
      >
        {message.parts ? (
          message.parts.map((part, index) => {
            if (part.type === "text") {
              return (
                <p key={index} className="whitespace-pre-wrap break-words leading-relaxed">
                  {part.text}
                </p>
              )
            }
            return null
          })
        ) : (
          <p className="whitespace-pre-wrap break-words leading-relaxed">
            {message.content}
          </p>
        )}
      </div>
    </div>
  )
}
