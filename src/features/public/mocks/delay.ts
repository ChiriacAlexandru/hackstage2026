/** Latență simulată pentru a vedea stările de încărcare în demo. */
export const delay = (ms = 450) => new Promise((r) => setTimeout(r, ms + Math.random() * 250))

/** Adaugă ?demoError=1 în URL pentru a vedea starea de eroare. */
export function maybeFail() {
  if (new URLSearchParams(window.location.search || window.location.hash.split('?')[1] || '').get('demoError') === '1') {
    throw new Error('Eroare simulată (demoError=1)')
  }
}
