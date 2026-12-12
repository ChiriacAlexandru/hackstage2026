/**
 * ⚠️ DEMO — simulare de căutare semantică în browser.
 * În producție, căutarea rulează în backend pe embeddings (text, imagine, voce, audiență).
 * Aici folosim un dicționar de concepte + potrivire pe cuvinte, suficient pentru prototip.
 */
import type { CompatibilityScore, Creator, CreatorFilters } from '../shared/types'
import { weightedEngagement } from '../shared/lib/format'

/** Concepte -> termeni înrudiți (sinonime / intenții). */
const CONCEPTS: Record<string, string[]> = {
  'skincare': ['skincare', 'ten', 'crema', 'creme', 'cosmetice', 'dermato', 'acnee', 'ser', 'spf', 'frumusete', 'beauty'],
  'machiaj': ['machiaj', 'makeup', 'ruj', 'fond de ten', 'beauty'],
  'modă': ['moda', 'haine', 'tinute', 'imbracaminte', 'fashion', 'outfit', 'pantofi', 'genti', 'designer'],
  'sport': ['sport', 'fitness', 'sala', 'alergare', 'maraton', 'antrenament', 'proteine', 'suplimente', 'adidasi', 'running', 'trail'],
  'nutriție': ['nutritie', 'proteine', 'dieta', 'sanatos', 'sanatoasa', 'healthy', 'vegan', 'bio'],
  'mâncare': ['mancare', 'retete', 'gatit', 'food', 'restaurant', 'bucatarie', 'ingrediente', 'cafea'],
  'familie': ['familie', 'copii', 'bebe', 'bebelusi', 'mama', 'parinti', 'parenting', 'jucarii', 'scutece'],
  'tech': ['tech', 'telefon', 'telefoane', 'laptop', 'laptopuri', 'gadget', 'gadgeturi', 'electronice', 'casti', 'smart', 'aplicatie', 'software'],
  'gaming': ['gaming', 'jocuri', 'gamer', 'consola', 'stream', 'pc', 'periferice', 'mouse', 'tastatura'],
  'călătorii': ['calatorii', 'travel', 'vacanta', 'hotel', 'hoteluri', 'cazare', 'city break', 'munte', 'turism', 'zbor'],
  'finanțe': ['finante', 'bani', 'banca', 'investitii', 'economisire', 'credit', 'card', 'buget', 'fintech', 'asigurare'],
  'educație': ['educatie', 'curs', 'cursuri', 'invatare', 'studenti', 'programare', 'ai', 'cariera', 'tutorial'],
  'sustenabilitate': ['sustenabil', 'sustenabilitate', 'eco', 'zero waste', 'reciclare', 'local', 'verde', 'natural', 'gradina'],
  'muzică': ['muzica', 'concert', 'festival', 'dj', 'audio', 'boxe', 'casti', 'producator'],
  'auto': ['auto', 'masina', 'masini', 'electric', 'electrice', 'ev', 'incarcare', 'mobilitate'],
  'tineri': ['tineri', 'gen z', 'genz', 'studenti', 'adolescenti'],
  'femei': ['femei', 'feminin', 'ea', 'mame'],
  'bărbați': ['barbati', 'masculin'],
}

export function normalize(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

function creatorCorpus(c: Creator) {
  return normalize([c.bio, c.tags.join(' '), c.categories.join(' '), c.ai.contentThemes.join(' '), c.ai.tone.join(' '), c.location.city].join(' '))
}

/** Extrage conceptele din interogare. */
export function detectConcepts(query: string): string[] {
  const q = normalize(query)
  return Object.entries(CONCEPTS)
    .filter(([, terms]) => terms.some((t) => new RegExp(`(^|\\W)${t}`).test(q)))
    .map(([concept]) => concept)
}

export interface SemanticMatch { relevance: number; matchedConcepts: string[] }

const AUDIENCE_CONCEPTS = ['tineri', 'femei', 'bărbați']
const hasTerm = (text: string, t: string) => new RegExp(`(^|\\W)${t}`).test(text)

export function semanticMatch(c: Creator, query: string): SemanticMatch {
  const q = normalize(query).trim()
  if (!q) return { relevance: 0, matchedConcepts: [] }
  const corpus = creatorCorpus(c)
  const concepts = detectConcepts(query)
  const contentConcepts = concepts.filter((x) => !AUDIENCE_CONCEPTS.includes(x))
  const matched = contentConcepts.filter((concept) => CONCEPTS[concept]!.some((t) => hasTerm(corpus, t)))
  // Dacă interogarea cere un tip de conținut și creatorul nu îl are, nu e relevant (publicul singur nu ajunge)
  if (contentConcepts.length && !matched.length) return { relevance: 0, matchedConcepts: [] }

  // Bonus pentru publicul țintă descris în căutare
  if (concepts.includes('tineri') && c.audience.ageGroups.find((a) => a.range === '18-24')!.share >= 30) matched.push('tineri')
  if (concepts.includes('femei') && c.audience.gender.female >= 65) matched.push('femei')
  if (concepts.includes('bărbați') && c.audience.gender.male >= 55) matched.push('bărbați')

  const words = q.split(/\s+/).filter((w) => w.length > 3)
  const wordHits = words.filter((w) => hasTerm(corpus, w)).length
  const unique = Array.from(new Set(matched))
  const conceptScore = concepts.length ? unique.length / concepts.length : 0
  const wordScore = words.length ? wordHits / words.length : 0
  return { relevance: Math.max(conceptScore, wordScore * 0.8), matchedConcepts: unique }
}

/** Prag minim de postări analizate pentru a afișa un scor (sub prag: „date insuficiente”). */
export const MIN_POSTS_FOR_SCORE = 50

export function compatibility(c: Creator, match: SemanticMatch, filters: CreatorFilters): CompatibilityScore | undefined {
  if (!filters.q.trim() || c.ai.postsAnalyzed < MIN_POSTS_FOR_SCORE || match.relevance === 0) return undefined
  const content = Math.round(55 + match.relevance * 45)
  const eng = weightedEngagement(c.platforms)
  const engagement = Math.round(Math.min(100, 45 + eng * 7))
  const audienceFit = Math.round(
    Math.min(100, 60 + (filters.audienceGender ? (c.audience.gender[filters.audienceGender] - 50) / 1.5 : 10) + c.audience.authenticity / 10),
  )
  const safety = c.ai.brandSafety
  const overall = Math.round(content * 0.4 + audienceFit * 0.25 + engagement * 0.2 + safety * 0.15)
  const reasons = [
    match.matchedConcepts.length ? `Conținut despre: ${match.matchedConcepts.join(', ')}` : 'Potrivire pe cuvinte cheie din bio și teme',
    `Engagement mediu ${eng.toFixed(1)}%`,
    `${c.audience.authenticity}% audiență estimată ca autentică`,
  ]
  return {
    overall,
    breakdown: [
      { label: 'Conținut', value: content },
      { label: 'Audiență', value: audienceFit },
      { label: 'Engagement', value: engagement },
      { label: 'Siguranță brand', value: safety },
    ],
    reasons,
  }
}
