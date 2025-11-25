import { NextRequest, NextResponse } from "next/server"
import OpenAI from "openai"

export const maxDuration = 30

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

// Whisper pricing (per minute)
const WHISPER_PRICING = {
  "whisper-1": 0.006, // $0.006 per minute
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const audioFile = formData.get("audio") as File
    
    if (!audioFile) {
      return NextResponse.json({ error: "No audio file provided" }, { status: 400 })
    }

    // Convert File to Buffer
    const buffer = Buffer.from(await audioFile.arrayBuffer())
    
    // Create a File-like object for OpenAI API
    const file = new File([buffer], audioFile.name, { type: audioFile.type })
    
    // Transcribe audio using Whisper
    const transcription = await openai.audio.transcriptions.create({
      file: file,
      model: "whisper-1",
      language: "es", // Spanish by default, can be made configurable
    })

    // Calculate cost based on audio duration
    // Note: We don't have duration from the API response, so we'll estimate
    // In a real implementation, you might want to get duration from the audio file
    const estimatedDurationMinutes = 1 // This should be calculated from actual audio duration
    const whisperCost = estimatedDurationMinutes * WHISPER_PRICING["whisper-1"]

    return NextResponse.json({
      text: transcription.text,
      cost: whisperCost,
      duration: estimatedDurationMinutes,
    })
  } catch (error) {
    console.error("[Whisper] Error:", error)
    return NextResponse.json(
      { error: "Error transcribing audio" },
      { status: 500 }
    )
  }
}
