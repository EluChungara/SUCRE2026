import {
  createGeminiClient,
  generateContentWithFallback,
  getGeminiModel,
} from '../src/server/geminiConfig.js'

export async function GET(): Promise<Response> {
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? ''
  const hasKey = apiKey.length > 0
  const model = getGeminiModel()
  const nodeVersion = process.version

  if (!hasKey) {
    return new Response(
      JSON.stringify({
        hasKey: false,
        model,
        nodeVersion,
        geminiOk: false,
        error: 'MISSING_KEY',
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      },
    )
  }

  try {
    const ai = createGeminiClient(apiKey)
    const { response, model: resolvedModel } = await generateContentWithFallback(ai, {
      contents: 'Responde solo OK',
      config: {
        maxOutputTokens: 128,
      },
    })

    const text = response.text?.trim() ?? ''
    const hasCandidates = Boolean(response.candidates && response.candidates.length > 0)
    return new Response(
      JSON.stringify({
        hasKey: true,
        model: resolvedModel,
        nodeVersion,
        geminiOk: text.length > 0 || hasCandidates,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      },
    )
  } catch (error) {
    console.error('[api/health] Gemini health check failed:', error)
    const rawMessage =
      error instanceof Error ? error.message : 'Gemini health check error'
    // Nunca exponer la llave si apareciera en el mensaje
    const safeError = rawMessage.split(apiKey).join('[REDACTED]')
    return new Response(
      JSON.stringify({
        hasKey: true,
        model,
        nodeVersion,
        geminiOk: false,
        error: safeError,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      },
    )
  }
}
