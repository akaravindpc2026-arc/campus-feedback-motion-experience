export type Label = 'Negative' | 'Neutral' | 'Positive'
export const LABELS: Label[] = ['Negative', 'Neutral', 'Positive']

export const SENTIMENT_COLOR: Record<Label, string> = {
  Positive: '#12A594',
  Neutral: '#F0A81E',
  Negative: '#F0584A',
}

export const INK = '#111110'
export const PAPER = '#F4F4F2'
