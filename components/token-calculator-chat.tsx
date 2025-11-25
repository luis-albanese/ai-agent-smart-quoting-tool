"use client"

import { useEffect, useState } from "react"
import { ChatInterface } from "./chat-interface"
import { ConfigPanel } from "./config-panel"
import { MetricsPanel } from "./metrics-panel"
import { Settings, MessageSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { UIMessage } from "ai"

export interface ChatConfig {
  systemPrompt: string
  model: string
  temperature: number
}

export interface TokenMetrics {
  promptTokens: number
  completionTokens: number
  totalTokens: number
  estimatedCost: number
}

export function TokenCalculatorChat() {
  const [config, setConfig] = useState<ChatConfig>({
    systemPrompt: "",
    model: "gpt-4o-mini",
    temperature: 0.7,
  })

  const [metrics, setMetrics] = useState<TokenMetrics>({
    promptTokens: 0,
    completionTokens: 0,
    totalTokens: 0,
    estimatedCost: 0,
  })

  const [showConfig, setShowConfig] = useState(false)

  // Track messages from ChatInterface for exporting
  const [messagesForExport, setMessagesForExport] = useState<UIMessage[]>([])

  // Reset signal for ChatInterface to clear conversation
  const [resetCounter, setResetCounter] = useState(0)

  // LocalStorage key for persisting system instructions
  const LS_KEY_SYSTEM_PROMPT = "cotizador_systemPrompt"

  // Load instructions from localStorage on mount
  useEffect(() => {
    try {
      const saved = typeof window !== "undefined" ? localStorage.getItem(LS_KEY_SYSTEM_PROMPT) : null
      if (saved !== null) {
        setConfig((prev) => ({ ...prev, systemPrompt: saved }))
      }
    } catch {}
  }, [])

  // Persist instructions to localStorage whenever they change
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(LS_KEY_SYSTEM_PROMPT, config.systemPrompt || "")
      }
    } catch {}
  }, [config.systemPrompt])

  // Reset only costs (keep instructions)
  const handleResetCosts = () => {
    setMetrics({ promptTokens: 0, completionTokens: 0, totalTokens: 0, estimatedCost: 0 })
    setMessagesForExport([])
    setResetCounter((c) => c + 1)
  }

  // Clear instructions (and localStorage), retain costs
  const handleClearInstructions = () => {
    setConfig((prev) => ({ ...prev, systemPrompt: "" }))
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem(LS_KEY_SYSTEM_PROMPT)
      }
    } catch {}
  }

  // Export conversation, instructions, and costs as JSON download
  const handleExport = () => {
    try {
      // Derive chat-only cost for current model (for reference), similar to MetricsPanel
      const MODEL_COSTS: Record<string, { input: number; output: number }> = {
        "gpt-4o-mini": { input: 0.15, output: 0.6 },
        "gpt-4o": { input: 2.5, output: 10 },
        "gpt-4-turbo": { input: 10, output: 30 },
        "gpt-4": { input: 30, output: 60 },
        "gpt-3.5-turbo": { input: 0.5, output: 1.5 },
      }
      const costs = MODEL_COSTS[config.model as keyof typeof MODEL_COSTS] || MODEL_COSTS["gpt-4o-mini"]
      const inputCost = (metrics.promptTokens / 1_000_000) * costs.input
      const outputCost = (metrics.completionTokens / 1_000_000) * costs.output
      const chatCost = inputCost + outputCost
      const whisperCost = Math.max(0, metrics.estimatedCost - chatCost)

      const exportPayload = {
        exportedAt: new Date().toISOString(),
        instructions: config.systemPrompt,
        model: config.model,
        temperature: config.temperature,
        metrics: {
          promptTokens: metrics.promptTokens,
          completionTokens: metrics.completionTokens,
          totalTokens: metrics.totalTokens,
          estimatedCost: metrics.estimatedCost,
          derived: {
            chatCost,
            whisperCost,
            inputCost,
            outputCost,
          },
        },
        conversation: messagesForExport.map((m) => ({
          id: m.id,
          role: m.role,
          text:
            Array.isArray(m.parts)
              ? m.parts
                  .filter((p: any) => p && p.type === "text")
                  .map((p: any) => p.text)
                  .join("\n")
              : (m as any).content ?? "",
        })),
      }

      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: "application/json;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "cotizador_export.json"
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error("[Export] Error generating export:", e)
    }
  }

  return (
    <div className="flex h-full w-full">
      {/* Config Panel - Desktop */}
      <div className="hidden lg:block w-80 border-r border-border bg-card">
        <ConfigPanel config={config} onConfigChange={setConfig} />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="border-b border-border bg-card px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            <h1 className="font-semibold text-lg">Cotizador de Tokens</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleResetCosts}>
              Reiniciar costos
            </Button>
            <Button variant="outline" size="sm" onClick={handleClearInstructions}>
              Limpiar instrucciones
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              Exportar
            </Button>
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setShowConfig(!showConfig)}>
              <Settings className="h-5 w-5" />
            </Button>
          </div>
        </header>

        {/* Mobile Config Panel */}
        {showConfig && (
          <div className="lg:hidden border-b border-border bg-card max-h-[50vh] overflow-y-auto">
            <ConfigPanel config={config} onConfigChange={setConfig} />
          </div>
        )}

        {/* Chat Interface */}
        <div className="flex-1 overflow-hidden">
          <ChatInterface
            config={config}
            onMetricsUpdate={setMetrics}
            currentMetrics={metrics}
            onMessagesChange={setMessagesForExport}
            resetSignal={resetCounter}
          />
        </div>
      </div>

      {/* Metrics Panel - Desktop */}
      <div className="hidden xl:block w-80 border-l border-border bg-card">
        <MetricsPanel metrics={metrics} model={config.model} />
      </div>
    </div>
  )
}
