export const fmtInt = (n: number): string => n.toLocaleString('en-US')
export const fmtPct = (x: number, digits = 1): string => `${(x * 100).toFixed(digits)}%`
