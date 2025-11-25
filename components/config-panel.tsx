"use client"

import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import type { ChatConfig } from "./token-calculator-chat"
import { Settings2 } from "lucide-react"

interface ConfigPanelProps {
  config: ChatConfig
  onConfigChange: (config: ChatConfig) => void
}

const MODELS = [
  { value: "gpt-4o-mini", label: "GPT-4o Mini", cost: { input: 0.15, output: 0.6 }, description: "Más rápido y económico" },
  { value: "gpt-4o", label: "GPT-4o", cost: { input: 2.5, output: 10 }, description: "Más inteligente y preciso" },
  { value: "gpt-4-turbo", label: "GPT-4 Turbo", cost: { input: 10, output: 30 }, description: "Alta capacidad de razonamiento" },
  { value: "gpt-4", label: "GPT-4", cost: { input: 30, output: 60 }, description: "Modelo original GPT-4" },
  { value: "gpt-3.5-turbo", label: "GPT-3.5 Turbo", cost: { input: 0.5, output: 1.5 }, description: "Rápido y económico" },
]

export function ConfigPanel({ config, onConfigChange }: ConfigPanelProps) {
  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <img
            src="https://www.smartway.com.ar/wp-content/uploads/2025/01/logo-smartway-web-black.png"
            alt="Smartway Logo"
            className="h-6 w-auto"
          />
          <div className="flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-muted-foreground" />
            <h2 className="font-semibold">Configuración</h2>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* System Prompt */}
        <div className="space-y-2">
          <Label htmlFor="system-prompt" className="text-sm font-medium">
            Instrucciones del Sistema
          </Label>
          <Textarea
            id="system-prompt"
            placeholder="Escribe aquí las instrucciones para el asistente. Por ejemplo: 'Eres un asistente especializado en...' o 'Analiza las conversaciones y extrae...'"
            value={config.systemPrompt}
            onChange={(e) => {
              const v = e.target.value
              onConfigChange({ ...config, systemPrompt: v })
              try {
                if (typeof window !== "undefined") {
                  localStorage.setItem("cotizador_systemPrompt", v || "")
                }
              } catch {}
            }}
            className="min-h-[120px] resize-none"
          />
          <p className="text-xs text-muted-foreground">
            Define cómo debe comportarse el asistente. Estas instrucciones se aplicarán a toda la conversación.
          </p>
        </div>

        {/* Model Selection */}
        <div className="space-y-2">
          <Label htmlFor="model" className="text-sm font-medium">
            Modelo
          </Label>
          <Select value={config.model} onValueChange={(value) => onConfigChange({ ...config, model: value })}>
            <SelectTrigger id="model">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MODELS.map((model) => (
                <SelectItem key={model.value} value={model.value}>
                  <div className="flex flex-col items-start">
                    <span>{model.label}</span>
                    <span className="text-xs text-muted-foreground">
                      ${model.cost.input}/M in · ${model.cost.output}/M out
                    </span>
                    <span className="text-xs text-muted-foreground italic">
                      {model.description}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Temperature */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="temperature" className="text-sm font-medium">
              Temperatura
            </Label>
            <span className="text-sm font-mono text-muted-foreground">{config.temperature.toFixed(1)}</span>
          </div>
          <Slider
            id="temperature"
            min={0}
            max={2}
            step={0.1}
            value={[config.temperature]}
            onValueChange={([value]) => onConfigChange({ ...config, temperature: value })}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Preciso</span>
            <span>Balanceado</span>
            <span>Creativo</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Controla la aleatoriedad de las respuestas. Valores más altos generan respuestas más creativas.
          </p>
        </div>
      </div>
    </div>
  )
}
