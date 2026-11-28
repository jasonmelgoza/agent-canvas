const shapes = {
  orbit:
    '<circle cx="40" cy="40" r="16" fill="none" stroke="#404040" stroke-width="4"/><circle cx="40" cy="24" r="4" fill="#404040"/>',
  bars:
    '<rect x="22" y="28" width="6" height="24" fill="#404040"/><rect x="34" y="20" width="6" height="32" fill="#404040"/><rect x="46" y="26" width="6" height="26" fill="#404040"/>',
  quarters:
    '<path d="M40 40 L40 16 A24 24 0 0 1 64 40 Z" fill="#404040"/><path d="M40 40 L16 40 A24 24 0 0 1 40 64 Z" fill="#737373"/>',
  ring: '<circle cx="40" cy="40" r="14" fill="none" stroke="#404040" stroke-width="6"/>',
} as const

export type MarkKind = keyof typeof shapes

export function placeholderMark(kind: MarkKind) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#e5e5e5"/>${shapes[kind]}</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
