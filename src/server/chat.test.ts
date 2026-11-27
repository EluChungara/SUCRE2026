import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { places } from '../data/places.js'
import {
  buildDeterministicContext,
  handleChatRequest,
  normalizeText,
  retrieveContext,
} from './chat.js'

describe('src/server/chat.ts (mini-RAG y contexto determinista)', () => {
  it('normaliza minúsculas y elimina tildes correctamente', () => {
    assert.equal(
      normalizeText("¿Qué dinosaurios pasaron por Cal Orck'o en Sucre?"),
      'que dinosaurios pasaron por cal orcko en sucre',
    )
    assert.equal(normalizeText('Terópodo, Ornitópodo y Anquilosaurio'), 'teropodo ornitopodo y anquilosaurio')
  })

  it('puntúa coincidencias, prioriza placeId y devuelve máximo 3 lugares por defecto', () => {
    const result = retrieveContext(
      '¿Qué se firmó en la Casa de la Libertad?',
      'es',
    )
    assert.equal(result.places.length, 3)
    assert.equal(result.places[0].id, 'casa-de-la-libertad')
    assert.equal(result.includeDinos, false)

    const withPlaceId = retrieveContext(
      '¿Qué se firmó en la Casa de la Libertad?',
      'es',
      'mirador-de-la-recoleta',
    )
    assert.equal(withPlaceId.places.length, 3)
    assert.equal(withPlaceId.places[0].id, 'mirador-de-la-recoleta')
  })

  it('incluye todos los lugares cuando la pregunta menciona abierto, gratis, museos, precio u horario', () => {
    for (const q of [
      '¿Qué está abierto ahora?',
      'Lugares gratis',
      '¿Cuáles son los museos?',
      '¿Cuál es el precio de entrada?',
      '¿Qué horario tienen?',
    ]) {
      const result = retrieveContext(q, 'es')
      assert.equal(result.places.length, places.length, `Falló para: ${q}`)
    }
  })

  it('incluye buildDinosGuideContext cuando se mencionan dinosaurios, huellas, Cal Orck’o o Lazari', () => {
    for (const q of [
      '¿Qué dinosaurios pasaron por Cal Orck’o?',
      'Cuéntame de las huellas',
      '¿Quién es Lazari el titanosaurio?',
      '¿Hubo terópodo, ornitópodo o anquilosaurio?',
    ]) {
      const result = retrieveContext(q, 'es')
      assert.equal(result.includeDinos, true, `Debía incluir dinos para: ${q}`)
      assert.ok(result.retrievedIds.includes('cal-orcko-dinos'))
    }
  })

  it('construye contexto determinista con estado solo si hay horario y precio solo si existe', () => {
    const bundle = retrieveContext('¿Qué está abierto ahora?', 'es')
    // Jueves 2026-08-06 15:00 Bolivia (19:00Z): Casa, San Felipe y Recoleta abiertos; Catedral y Cretácico sin horario
    const ctx = buildDeterministicContext(bundle, 'es', new Date('2026-08-06T19:00:00Z'))

    assert.match(ctx, /\[casa-de-la-libertad\] Casa de la Libertad[\s\S]*Estado actual: Abierto ahora/)
    assert.match(ctx, /\[casa-de-la-libertad\][\s\S]*Precio: Bs\. 15/)
    assert.match(ctx, /\[catedral-metropolitana\] Catedral Metropolitana[\s\S]*Precio: Gratis/)

    // Catedral no tiene horario -> su bloque NO debe incluir "Estado actual"
    const catedralBlock = ctx.split('\n\n').find((b) => b.startsWith('[catedral-metropolitana]'))
    assert.ok(catedralBlock)
    assert.doesNotMatch(catedralBlock, /Estado actual/)
    assert.doesNotMatch(catedralBlock, /Horario/)
  })

  it('devuelve status 500 amable si falta GEMINI_API_KEY y 400 si falta question', async () => {
    const badReq = new Request('http://localhost/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: '   ', lang: 'es' }),
    })
    const badRes = await handleChatRequest(badReq, { apiKey: '' })
    assert.equal(badRes.status, 400)

    const missingKeyReq = new Request('http://localhost/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: '¿Qué está abierto ahora?', lang: 'es' }),
    })
    const missingKeyRes = await handleChatRequest(missingKeyReq, { apiKey: '' })
    assert.equal(missingKeyRes.status, 500)
    const body = (await missingKeyRes.json()) as { error: string; errorCode?: string }
    assert.ok(body.error.includes('Lazari'))
    assert.equal(body.errorCode, 'MISSING_KEY')
  })
})
