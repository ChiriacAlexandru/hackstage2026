/** Normalizare pentru căutare: litere mici, fără diacritice. */
export const normalizeText = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim()
