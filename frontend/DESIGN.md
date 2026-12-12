# Design System — Influencer Marketplace

## 1. Direcție vizuală
Dark Plum & White: premium, editorial, modern, creativ și orientat către business. Fundaluri solide, fotografii mari, spațiere generoasă și accente roz pudrat. Aceste reguli se aplică tuturor celor trei module: Public & Auth, Brand Dashboard și Creator Dashboard.

## 2. Design tokens
```css
:root {
  --background: #382A34;
  --background-secondary: #493641;
  --surface: #FFFFFF;
  --surface-secondary: #F8F4F6;
  --primary: #D49BAE;
  --primary-hover: #C58A9F;
  --primary-light: #F2DCE4;
  --text-on-dark: #FFFFFF;
  --text-on-light: #382A34;
  --muted-on-dark: #C5B5BF;
  --muted-on-light: #806A76;
  --border-dark: #5D4957;
  --border-light: #EADDE3;
  --success: #246B50;
  --warning: #805517;
  --error: #A83249;
  --radius: 16px;
  --font-family: 'Plus Jakarta Sans', sans-serif;
}
```
- Fundalul aplicației: Dark Plum. Sidebar: Soft Plum. Carduri și formulare: alb.
- Rozul pudrat este accent, nu culoarea dominantă a tuturor componentelor.
- Text pe roz: Dark Plum, nu alb. Text pe alb: Dark Plum. Text secundar pe fundal închis: Muted Lavender.
- Stările semantice folosesc și text/iconuri, nu exclusiv culoare. Pe fundal închis, afișează stările în suprafețe deschise sau folosește variante cu contrast verificat.
- Nu introduce culori locale în componente; utilizează tokenurile comune.

## 3. Tipografie
Plus Jakarta Sans, cu fallback sans-serif. Titluri 600–700, text 400–500, etichete 500–600.

| Element | Dimensiune / line-height |
|---|---|
| Hero desktop | 56–64px / 1.1 |
| Hero mobil | 36–40px / 1.15 |
| H1 dashboard | 28–32px / 1.25 |
| H2 | 22–24px / 1.3 |
| H3 | 18–20px / 1.4 |
| Body | 14–16px / 1.5 |
| Caption | 12–13px / 1.5 |

## 4. Layout și responsive
- Mobile-first; fără scroll orizontal la 320px. Breakpoints: 640, 768, 1024, 1280px.
- Spațiere pe grilă de 4px: 4, 8, 12, 16, 24, 32, 48, 64px.
- Container public: max-width 1280px, padding lateral 16px mobil / 32px desktop.
- Dashboard: sidebar 248px desktop, conținut flexibil cu padding 24–32px; pe mobil sidebar devine drawer.
- Carduri: 16px radius, padding 16–24px, borduri discrete. Grid marketplace: 1 coloană mobil, 2 tabletă, 3–4 desktop.
- Tabele: scroll în container sau reprezentare în carduri pe mobil; niciodată scroll pe întreaga pagină.

## 5. Componente comune
- Button primary pe fundal închis: alb sau Dusty Rose, text Dark Plum. Pe card alb: Dark Plum cu text alb.
- Button secondary: contur adaptat fundalului; ghost pentru acțiuni terțiare.
- Butoane și inputuri: înălțime minimă 44px, radius 10–12px; focus vizibil, stări disabled/loading/hover.
- Inputuri: fundal alb, label permanent, placeholder secundar, erori sub câmp.
- Card creator: fotografie 3:4, nume, categorie, platforme, audiență, engagement, tarif și CTA. Scor AI doar dacă există date suficiente; nu îl prezenta ca randament garantat.
- Sidebar: iconuri Lucide 20px, text alb, selecție Dusty Rose cu text Dark Plum.
- Modaluri: suprafață albă, radius 16px, titlu clar, acțiuni în footer; focus trap și Escape.
- Chat: conversații și mesaje pe suprafețe albe, costul în credite explicit înainte de inițiere; pe mobil afișează lista și conversația separat.
- Grafice: paletă coerentă, legendă, valori și axe lizibile; fără grafice 3D.

## 6. Reguli specifice paginilor
### Public & Auth
Landing cu fundal Dark Plum, titluri albe, accent roz, CTA alb și fotografii editoriale. Marketplace cu carduri albe și filtre clare. Profil public cu portofoliu, statistici, servicii, tarife și CTA de contact. Login/register: formular alb pe fundal Dark Plum.

### Brand Dashboard
Dashboard cu KPI-uri în carduri albe, navigație Soft Plum. Discover și Matching: filtre, explicații ale compatibilității și rezultate. Campaigns: status, buget, progres. AI Studio: brief, selecție creator, permisiuni, previzualizare, cost și aprobare. Credits: sold, costuri și istoric transparent.

### Creator Dashboard
Onboarding etapizat, profil și conectare conturi sociale. Analytics cu grafice clare. Licențiere imagine/voce: consimțământ separat, durată, canale, teritoriu și restricții. Aprobări: preview reclamă, brand, produs, text, acceptare/respingere. Earnings: sold disponibil, în așteptare și tranzacții.

## 7. Imagini, iconuri și animații
- Fotografii naturale, editoriale, fără filtre roz aplicate uniform. Folosește imagini autorizate; datele demo trebuie marcate.
- Lucide Icons, stroke 1.75–2, fără amestec de familii de iconuri.
- Tranziții 150–250ms; respectă prefers-reduced-motion.
- Evită gradientele excesive, glassmorphism, umbrele grele și animațiile decorative care încetinesc navigarea.

## 8. Accesibilitate și stări UI
- Țintește WCAG 2.2 AA: contrast text normal minimum 4.5:1, text mare și componente relevante 3:1. Verifică fiecare combinație finală, inclusiv hover/focus.
- Navigare completă prin tastatură, etichete accesibile, alt text și focus vizibil.
- Fiecare pagină cu date trebuie să aibă loading, empty, error și success states.
- Acțiunile financiare și licențierea necesită confirmare explicită. Reclamele AI trebuie marcate; nu afișa materiale neaprobate ca disponibile pentru publicare.

## 9. Reguli de implementare pentru echipă și agenți AI
- Un singur design system și set de tokenuri pentru toate modulele.
- Reutilizează componentele din shared/components; nu duplica butoane, formulare, modaluri, chat sau layouturi.
- Dacă proiectul folosește React + TypeScript + Tailwind, mapează tokenurile în tema Tailwind și folosește clase semantice.
- Nu modifica paleta, fontul sau structura comună fără acordul echipei.
- Nu inventa un nume final de brand. Folosește numele configurat în proiect.
- Nu implementa funcționalități false: datele mock trebuie separate de API și marcate în demo.
- Înainte de merge: verifică responsive la 320, 390, 768, 1024 și 1440px, contrastul, tastatura și consistența cu celelalte module.

## 10. Criterii de acceptare
- [ ] Dark Plum este fundalul dominant, cardurile sunt albe, rozul este accent.
- [ ] Toate cele trei module folosesc aceleași tokenuri, fonturi și componente.
- [ ] Interfața este responsive și accesibilă.
- [ ] Stările de încărcare, eroare și lipsă de date sunt implementate.
- [ ] Costurile, permisiunile și aprobările sunt afișate clar.
- [ ] Nu există culori hardcodate în componente sau stiluri vizuale contradictorii.

Notă: dimensiunile, breakpoints și culorile semantice sunt propuneri inițiale de implementare; se pot ajusta centralizat după testarea prototipului.
