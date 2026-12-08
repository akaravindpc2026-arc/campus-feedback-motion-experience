import * as THREE from 'three'
import { SENTIMENT_COLOR, type Label } from '../lib/colors'

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = w
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** Draws one anonymised review as a card texture. The text is the real dataset snippet. */
export function makeCardTexture(text: string, label: Label, w: number, h: number, maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const pad = w * 0.06
  const cw = w - pad * 2
  const ch = h - pad * 2
  const color = SENTIMENT_COLOR[label]

  ctx.clearRect(0, 0, w, h)
  // card body with soft shadow
  ctx.save()
  ctx.shadowColor = 'rgba(17,17,16,0.16)'
  ctx.shadowBlur = w * 0.045
  ctx.shadowOffsetY = w * 0.014
  ctx.fillStyle = '#FCFCFA'
  roundRect(ctx, pad, pad, cw, ch, w * 0.055)
  ctx.fill()
  ctx.restore()
  ctx.strokeStyle = '#E4E4DE'
  ctx.lineWidth = Math.max(1, w * 0.004)
  roundRect(ctx, pad, pad, cw, ch, w * 0.055)
  ctx.stroke()

  // sentiment chip
  const inner = pad + w * 0.06
  const chipH = w * 0.075
  ctx.font = `600 ${w * 0.036}px Inter, system-ui, sans-serif`
  const chipText = label.toUpperCase()
  const chipW = ctx.measureText(chipText).width + w * 0.1
  ctx.fillStyle = color
  roundRect(ctx, inner, inner, chipW, chipH, chipH / 2)
  ctx.fill()
  ctx.fillStyle = '#111110'
  ctx.textBaseline = 'middle'
  ctx.fillText(chipText, inner + w * 0.05, inner + chipH / 2 + 1)

  // quote
  const fontPx = w * 0.07
  ctx.font = `600 ${fontPx}px "Inter Tight", Inter, system-ui, sans-serif`
  ctx.fillStyle = '#111110'
  ctx.textBaseline = 'alphabetic'
  const maxW = cw - w * 0.12
  const lh = fontPx * 1.2
  const top = inner + chipH + w * 0.1
  const maxLines = Math.floor((pad + ch - w * 0.14 - top) / lh)
  let lines = wrap(ctx, `“${text}”`, maxW)
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines)
    lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…'
  }
  lines.forEach((l, i) => ctx.fillText(l, inner, top + fontPx + i * lh))

  // footer
  ctx.font = `500 ${w * 0.03}px Inter, system-ui, sans-serif`
  ctx.fillStyle = '#8A8A84'
  ctx.fillText('Anonymised student review', inner, pad + ch - w * 0.06)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(pad + cw - w * 0.08, pad + ch - w * 0.072, w * 0.014, 0, Math.PI * 2)
  ctx.fill()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = Math.min(4, maxAniso)
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  return tex
}
