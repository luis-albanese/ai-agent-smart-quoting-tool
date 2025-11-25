import { consumeStream, convertToModelMessages, streamText, type UIMessage } from "ai"
import { openai } from "@ai-sdk/openai"

export const maxDuration = 30

// OpenAI model pricing (per 1M tokens)
const MODEL_PRICING = {
  "gpt-4o": { input: 2.5, output: 10 },
  "gpt-4o-mini": { input: 0.15, output: 0.6 },
  "gpt-4-turbo": { input: 10, output: 30 },
  "gpt-3.5-turbo": { input: 0.5, output: 1.5 },
  "gpt-4": { input: 30, output: 60 },
  "whisper-1": { input: 0.006, output: 0 }, // Per minute
}

// Helper function to calculate tokens manually
function calculateTokens(text: string): number {
  // Simple estimation: 1 token ≈ 4 characters for English, 3 characters for Spanish
  // This is a rough approximation but works for cost estimation
  const avgCharsPerToken = 3.5
  return Math.ceil(text.length / avgCharsPerToken)
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    console.log("[OpenAI] Raw request body:", JSON.stringify(body, null, 2))
    
    // Handle both useChat format and custom format
    const { messages, systemPrompt, model, temperature } = body

    // Get config from body or use defaults
    const finalSystemPrompt = systemPrompt || "Eres un asistente útil."
    const finalModel = model || "gpt-4o-mini"
    const finalTemperature = temperature || 0.7

    console.log("[OpenAI] System Prompt:", finalSystemPrompt)
    console.log("[OpenAI] Model:", finalModel)
    console.log("[OpenAI] Temperature:", finalTemperature)

  // Convert messages and add system prompt
  const prompt = convertToModelMessages([
      { id: "system", role: "system", parts: [{ type: "text", text: finalSystemPrompt }] },
    ...messages,
  ])

    console.log("[OpenAI] Full prompt structure:", JSON.stringify(prompt, null, 2))

    // Calculate input tokens manually
    const inputText = prompt.map(msg => 
      typeof msg.content === 'string' ? msg.content : 
      Array.isArray(msg.content) ? msg.content.map(c => c.type === 'text' ? c.text : '').join('') : ''
    ).join(' ')
    
    const inputTokens = calculateTokens(inputText)
    console.log("[OpenAI] Calculated input tokens:", inputTokens)

    const result = await streamText({
      model: openai(finalModel),
      prompt,
      temperature: finalTemperature,
      abortSignal: req.signal,
    })

        // Wait for the result to complete
        const responseText = await result.text
        console.log("[OpenAI] Response text:", responseText)

        // Calculate tokens manually
        const completionTokens = calculateTokens(responseText)
        const totalTokens = inputTokens + completionTokens

        // Calculate costs
        const pricing = MODEL_PRICING[finalModel as keyof typeof MODEL_PRICING] || MODEL_PRICING["gpt-4o-mini"]
        const inputCost = (inputTokens / 1_000_000) * pricing.input
        const outputCost = (completionTokens / 1_000_000) * pricing.output
        const totalCost = inputCost + outputCost

        console.log(`[OpenAI] Token breakdown: ${inputTokens} input + ${completionTokens} output = ${totalTokens} total`)
        console.log(`[OpenAI] Cost breakdown: $${inputCost.toFixed(6)} input + $${outputCost.toFixed(6)} output = $${totalCost.toFixed(6)} total`)

        // Return the response as JSON
        return new Response(JSON.stringify({
          content: responseText,
          usage: {
            promptTokens: inputTokens,
            completionTokens: completionTokens,
            totalTokens: totalTokens,
            cost: totalCost
          }
        }), {
          headers: { "Content-Type": "application/json" },
        })
  } catch (error) {
    console.error("[OpenAI] Error:", error)
    return new Response(JSON.stringify({ error: "Error processing request" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
}
