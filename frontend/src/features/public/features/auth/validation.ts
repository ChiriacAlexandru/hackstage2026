export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

export function passwordIssues(v: string): string | undefined {
  if (v.length < 8) return 'Parola trebuie să aibă minimum 8 caractere.'
  if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return 'Folosește cel puțin o literă și o cifră.'
  return undefined
}

export function passwordStrength(v: string): { score: 0 | 1 | 2 | 3; label: string } {
  let s = 0
  if (v.length >= 8) s++
  if (/[A-Z]/.test(v) && /[a-z]/.test(v) && /\d/.test(v)) s++
  if (v.length >= 12 || /[^A-Za-z0-9]/.test(v)) s++
  return { score: s as 0 | 1 | 2 | 3, label: ['Foarte slabă', 'Slabă', 'Bună', 'Puternică'][s]! }
}

export const USERNAME_RE = /^[a-z0-9._]{3,24}$/
