"use client"

import type { TokenMetrics } from "./token-calculator-chat"
import { Card } from "@/components/ui/card"
import { BarChart3, Coins, Zap, DollarSign } from "lucide-react"

interface MetricsPanelProps {
  metrics: TokenMetrics
  model: string
}

const MODEL_COSTS = {
  "gpt-4o-mini": { input: 0.15, output: 0.6 },
  "gpt-4o": { input: 2.5, output: 10 },
  "gpt-4-turbo": { input: 10, output: 30 },
  "gpt-4": { input: 30, output: 60 },
  "gpt-3.5-turbo": { input: 0.5, output: 1.5 },
}

export function MetricsPanel({ metrics, model }: MetricsPanelProps) {
  const costs = MODEL_COSTS[model as keyof typeof MODEL_COSTS] || MODEL_COSTS["gpt-4o-mini"]

  // Use the estimated cost from the parent component (includes Whisper + Chat costs)
  const totalCost = metrics.estimatedCost

  // Calculate individual costs for display
  const inputCost = (metrics.promptTokens / 1_000_000) * costs.input
  const outputCost = (metrics.completionTokens / 1_000_000) * costs.output
  const chatCost = inputCost + outputCost

  // Calculate Whisper cost more accurately
  const whisperCost = Math.max(0, totalCost - chatCost)

  console.log(`[Metrics] Total: $${totalCost.toFixed(6)}, Chat: $${chatCost.toFixed(6)}, Whisper: $${whisperCost.toFixed(6)}`)

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-muted-foreground" />
          <h2 className="font-semibold">Métricas</h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Token Usage */}
        <Card className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Zap className="h-4 w-4 text-primary" />
            <span>Uso de Tokens</span>
          </div>

          <div className="space-y-2">
            <MetricRow label="Entrada" value={metrics.promptTokens.toLocaleString()} color="text-blue-500" />
            <MetricRow label="Salida" value={metrics.completionTokens.toLocaleString()} color="text-green-500" />
            <div className="pt-2 border-t border-border">
              <MetricRow label="Total" value={metrics.totalTokens.toLocaleString()} color="text-foreground" bold />
            </div>
          </div>
        </Card>

        {/* Cost Breakdown */}
        <Card className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <DollarSign className="h-4 w-4 text-primary" />
            <span>Desglose de Costos</span>
          </div>

          <div className="space-y-2">
            <MetricRow label="Entrada" value={`$${inputCost.toFixed(6)}`} color="text-blue-500" />
            <MetricRow label="Salida" value={`$${outputCost.toFixed(6)}`} color="text-green-500" />
            {whisperCost > 0.000001 && (
              <MetricRow label="Whisper" value={`$${whisperCost.toFixed(6)}`} color="text-purple-500" />
            )}
            <div className="pt-2 border-t border-border">
              <MetricRow label="Total" value={`$${totalCost.toFixed(6)}`} color="text-foreground" bold />
            </div>
          </div>
        </Card>

        {/* Pricing Info */}
        <Card className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Coins className="h-4 w-4 text-primary" />
            <span>Tarifas del Modelo</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Entrada:</span>
              <span className="font-mono">${costs.input}/M tokens</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Salida:</span>
              <span className="font-mono">${costs.output}/M tokens</span>
            </div>
          </div>
        </Card>

        {/* Session Stats */}
        {totalCost > 0 && (
          <Card className="p-4 space-y-2 bg-primary/5 border-primary/20">
            <p className="text-xs text-muted-foreground">Sesión Actual</p>
            <p className="text-2xl font-bold text-primary">${totalCost.toFixed(4)}</p>
            <p className="text-xs text-muted-foreground">{metrics.totalTokens.toLocaleString()} tokens usados</p>
            {whisperCost > 0.000001 && (
              <p className="text-xs text-purple-600">Incluye transcripción de audio</p>
            )}
            <p className="text-xs text-red-600 mt-1">Los costos calculados son aproximados y pueden variar en más o menos en el total facturado por OpenIA.</p>
          </Card>
        )}
      </div>
    </div>
  )
}

function MetricRow({
  label,
  value,
  color = "text-foreground",
  bold = false,
}: {
  label: string
  value: string
  color?: string
  bold?: boolean
}) {
  return (
    <div className="flex justify-between items-center">
      <span className={`text-sm ${bold ? "font-semibold" : "text-muted-foreground"}`}>{label}</span>
      <span className={`font-mono text-sm ${color} ${bold ? "font-semibold" : ""}`}>{value}</span>
    </div>
  )
}
