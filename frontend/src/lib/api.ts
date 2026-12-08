import type { Label } from './colors'

export const API_URL: string =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? 'http://localhost:8000'

export interface Snippet { id: string; text: string; sentiment: Label }
export interface SnippetsPayload { items: Snippet[] }

export interface Overview {
  total_reviews: number
  total_aspect_annotations: number
  sentiment_distribution: { label: Label; count: number; share: number }[]
  aspect_annotation_sentiment: { label: Label; count: number }[]
  dataset: { name: string; repository: string; paper: string; licence: string; scope_note: string }
}

export interface Term { term: string; count: number }
export interface CategoryItem {
  category: string
  mentions: number
  positive: number
  neutral: number
  negative: number
  negative_share: number
  positive_share: number
  top_aspects: Term[]
  top_negative_opinions: Term[]
  top_positive_opinions: Term[]
}
export interface CategoriesPayload {
  method: string
  specified_annotations: number
  categorised_annotations: number
  coverage: number
  categories: CategoryItem[]
}
export interface KeywordsPayload {
  method: string
  negative: Term[]
  neutral: Term[]
  positive: Term[]
}

export interface ReportRow {
  name: string
  precision: number
  recall: number
  'f1-score': number
  support: number
}
export interface ModelCard {
  algorithm: string
  labels: Label[]
  accuracy: number
  macro_f1: number
  train_rows: number
  test_rows: number
  confusion_matrix: number[][]
  classification_report: ReportRow[]
  vocabulary_size: number
  evaluation: string
  limitations: string[]
}

export interface PredictResponse {
  label: Label
  confidence: number
  probabilities: Record<Label, number>
  class_metrics: { precision: number; recall: number; 'f1-score': number; support: number } | null
  disclaimer: string
}

const cache = new Map<string, Promise<unknown>>()

export function getJson<T>(path: string): Promise<T> {
  let p = cache.get(path) as Promise<T> | undefined
  if (!p) {
    p = fetch(`${API_URL}${path}`).then(async (r) => {
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
      return (await r.json()) as T
    })
    cache.set(path, p)
    p.catch(() => cache.delete(path)) // allow retry after failure
  }
  return p
}

export async function predict(text: string): Promise<PredictResponse> {
  const r = await fetch(`${API_URL}/api/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!r.ok) {
    let detail = `${r.status} ${r.statusText}`
    try {
      const j = await r.json()
      if (Array.isArray(j?.detail) && j.detail[0]?.msg) detail = String(j.detail[0].msg)
    } catch { /* ignore */ }
    throw new Error(detail)
  }
  return (await r.json()) as PredictResponse
}

export async function pingHealth(): Promise<boolean> {
  try {
    const r = await fetch(`${API_URL}/api/health`, { cache: 'no-store' })
    return r.ok
  } catch {
    return false
  }
}
