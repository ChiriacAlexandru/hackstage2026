# Creator Dashboard (Persoana 3)

Interfața pentru creatori (influenceri): profil, analiză AI, licențierea imaginii și vocii, restricții, aprobări de reclame, mesagerie și venituri. Respectă `DESIGN.md` (tokenuri, Plus Jakarta Sans, Lucide, Dark Plum + carduri albe, WCAG 2.2 AA).

## Pornire
```bash
npm install
cp .env.example .env      # VITE_APP_NAME, VITE_USE_MOCK, VITE_API_BASE_URL
npm run dev               # http://localhost:5173/creator/dashboard
npm run build             # typecheck + build
npm run build:preview     # un singur fișier HTML (hash router), pentru demo
```

## Presupuneri (de confirmat cu echipa)
- Stack: React 19 + TypeScript + Tailwind CSS 4 + React Router 7 + lucide-react (DESIGN §9 îl menționează ca variantă).
- Numele platformei nu e inventat: vine din `VITE_APP_NAME` (implicit „Marketplace”).
- Monedă RON, comision platformă 15%, cost mesaj inițial 15 credite, retragere minimă 100 RON: valori demo, ajustabile.
- Endpoint-urile din `api/client.ts` sunt propuneri pentru backend.

## Structură
```
src/
  styles/tokens.css        tokenurile exacte din DESIGN.md §2
  styles/index.css         maparea tokenurilor în tema Tailwind (bg-surface, text-on-light, bg-primary…)
  config/app.ts            nume aplicație, mock on/off, formatare RON/date
  shared/components/       Button, LinkButton, Card, Badge, AiLabel, DemoTag, Field (TextField, Select,
                           Checkbox, Switch, ChipGroup), Modal (focus trap + Escape), States (loading/
                           empty/error/notice), Tabs, Stat, Charts (BarList, ColumnChart, LineChart, Donut)
  shared/layout/           DashboardLayout (sidebar 248px / drawer pe mobil) – reutilizabil pentru Brand Dashboard
  shared/hooks/useResource încărcare date cu stări + comutator „Stare demo” (live/încărcare/gol/eroare)
  features/creator/
    api/types.ts           contractele de date
    api/client.ts          singurul punct de acces la date (mock sau API real)
    api/mock/data.ts       DATE DEMO, separate și marcate
    pages/*.tsx            cele 17 pagini
    routes.tsx             rutele /creator/*
```
`shared/` e gândit să fie mutat în pachetul comun al echipei (DESIGN §9: nu duplicați componente).

## Rute
| Pagină | Rută |
|---|---|
| Configurare inițială profil | /creator/onboarding |
| Dashboard | /creator/dashboard |
| Editare profil public | /creator/profile |
| Conturi social media | /creator/social-accounts |
| Analiza conținutului cu AI | /creator/content-analysis |
| Analiza audienței | /creator/audience |
| Configurare imagine și voce AI | /creator/digital-twin |
| Servicii și tarife | /creator/services |
| Cereri de colaborare | /creator/requests |
| Colaborări active | /creator/collaborations |
| Licențiere imagine și voce | /creator/licenses |
| Categorii și branduri interzise | /creator/restrictions |
| Reclame în așteptarea aprobării | /creator/approvals |
| Istoric reclame | /creator/creatives |
| Mesagerie | /creator/messages |
| Venituri și retrageri | /creator/earnings |
| Setări cont | /creator/settings |

## Reguli de produs implementate
- Licențiere: consimțământ separat pentru imagine și voce + confirmarea termenilor; durată, canale, teritoriu afișate înainte de semnare; revocare cu confirmare.
- Aprobări: preview marcat „Generat cu AI” și „nepublicabilă până la aprobare”; aprobare cu bifă de confirmare, respingere cu motiv obligatoriu.
- Restricții: categorii, branduri, expresii interzise; cererile care încalcă restricțiile nu pot fi acceptate (câmpul `violatesRestriction` vine din backend).
- Mesagerie: costul în credite plătit de brand e afișat în conversație; pe mobil lista și conversația sunt ecrane separate.
- Financiar: retragerea cere confirmare explicită; sumele nete după comision sunt afișate înainte de acceptare.

## Verificat
- `tsc` fără erori, build OK.
- Fără scroll orizontal la 320px pe toate cele 17 rute; capturi la 320/390/1024/1440.
- Contrast tokenuri (WCAG): text pe Dark Plum 13.6:1, muted pe Dark Plum 6.9:1, Dark Plum pe Dusty Rose 5.9:1, muted pe alb 4.95:1. Chenarele inputurilor folosesc `muted-on-light` (≥3:1), nu `border-light` (1.3:1).
- Ce rămâne: test cu cititor de ecran real și verificarea la 768/1440 cu modulele celorlalți colegi.
