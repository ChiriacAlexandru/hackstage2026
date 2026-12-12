# Hackstage Marketplace

`frontend/`: React + TypeScript + Vite. `backend/`: NestJS + PostgreSQL (`pg`, SQL parametrizat, fără ORM). Node.js 22+, PostgreSQL 15+ (Compose folosește 17).

## Pornire

```powershell
npm install
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
docker compose up -d postgres
npm run db:migrate
npm run dev
```

Frontend: http://localhost:5173. API: http://localhost:3000/api. Vite trimite `/api` către backend. Dacă ai deja PostgreSQL, configurează `backend/.env` cu propriul `DATABASE_URL`; Docker este opțional. Migrarea este tranzacțională, versionată și poate fi rulată repetat.

`npm run build` compilează ambele proiecte. Backendul în modul `dev` compilează la pornire și urmărește fișierele compilate; după schimbări în sursele backend rulează `npm run build -w backend` sau repornește `npm run dev`. Frontendul are HMR.

## Autentificare

1. Creează un cont brand sau creator din interfață.
2. Deschide linkul din email și apasă „Confirmă emailul”.
3. Autentifică-te. Cookie-ul HttpOnly păstrează sesiunea; `/auth/me` o restaurează la refresh.
4. Recuperarea parolei trimite un link valabil 60 minute. Schimbarea parolei invalidează toate sesiunile. Confirmarea emailului expiră după 24 ore. Tokenurile sunt de unică folosință și stocate numai ca hash.

Implicit, `EMAIL_TRANSPORT=file` scrie emailurile în `backend/.mail/*.json`, pentru dezvoltare fără chei externe. Linkurile nu sunt returnate prin API. Pentru emailuri reale setează `EMAIL_TRANSPORT=resend`, `RESEND_API_KEY` și `EMAIL_FROM` cu un expeditor verificat în Resend. În producție sunt obligatorii Resend, HTTPS și `NODE_ENV=production` (cookie Secure). Configurează un reverse proxy care servește frontendul și `/api` pe același site și setează `FRONTEND_URL` exact la originea frontendului. Nu pune secrete în variabile `VITE_*`.

Auth, identitatea brandului, produsele, campaniile, invitațiile de campanie, restricțiile creatorilor, consimțământul pentru AI și scenariile AI Studio folosesc API real indiferent de `VITE_USE_MOCK`. Comutatorul rămâne pentru celelalte module demonstrative ale colegilor, inclusiv indicatorii din dashboard și fluxurile financiare. Datele demo nu sunt importate în tabelele AI Studio și nu sunt trimise către OpenAI.

## Contract API

Toate rutele au prefix `/api`. POST folosește `application/json`. Înregistrarea nu autentifică automat; emailul trebuie verificat.

| Metodă | Rută | Date / răspuns |
|---|---|---|
| POST | /auth/register/brand | email, password, companyName, contactName, industry, website?, acceptTerms=true, marketing? |
| POST | /auth/register/creator | email, password, displayName, username, mainPlatform, category, acceptTerms=true, isAdult=true |
| POST | /auth/login | email, password, remember?; setează cookie și returnează user |
| GET | /auth/me | utilizatorul autentificat: id, email, role, displayName, emailVerified |
| POST | /auth/logout | {}; invalidează sesiunea și șterge cookie-ul |
| POST | /auth/verify-email | token |
| POST | /auth/resend-verification | email |
| POST | /auth/forgot-password | email |
| POST | /auth/reset-password | token, password |
| GET | /creators/username-available?u=... | { available: boolean } |

Înregistrarea returnează `userId`, `accountType`, `requiresVerification`, `emailSent`. Dacă livrarea emailului eșuează, contul rămâne creat și emailul poate fi retrimis din login. Erori: 400 validare/token invalid, 401 sesiune sau credențiale invalide, 403 rol/origine invalidă, 409 email/username ocupat, 429 limitare cereri. Parole: 8–128 caractere, minimum o literă și o cifră. Emailurile sunt normalizate; username-ul este unic.

## Pentru colegi

`users.id` (UUID) este identitatea comună pentru toate modulele. `users.role` este `brand` sau `creator`. `brand_profiles.user_id` și `creator_profiles.user_id` sunt chei externe către utilizator; datele introduse la înregistrare sunt deja salvate. Extindeți aceste tabele prin migrații noi, fără duplicarea utilizatorilor. Nu schimbați migrarea inițială după ce echipa a aplicat-o.

Importați `AuthModule` în modulele noi pentru `Database`, `AuthService` și `AuthGuard`. Exemplu pentru endpoint de brand:

```ts
@UseGuards(AuthGuard)
@Roles('brand')
@Get('products')
list(@Req() req: Request & { user: AuthUser }) {
  return this.db.query('SELECT * FROM products WHERE user_id = $1', [req.user.id]);
}
```

Importuri: `AuthGuard`, `Roles` din `src/auth.guard`, `AuthUser` din `src/auth.service`. Folosiți întotdeauna `req.user.id` pentru proprietar, nu un ID trimis de client. `@Roles` necesită `AuthGuard`. Toate endpointurile de business trebuie protejate explicit. SQL parametrizat pentru valori și tranzacții pentru operațiuni care modifică mai multe tabele.

- Persoana 2: marketplace, profiluri, conturi sociale, produse, servicii, favorite; extinde profilurile existente.
- Persoana 3: campanii, colaborări, licențe, mesagerie, notificări, credite, facturare, venituri; referă participanții prin UUID-urile din `users`.

Sesiuni: 12 ore fără „Ține-mă minte”, 30 zile cu opțiunea activată. Cookie-urile de sesiune sunt opace, nu JWT, și sunt verificate în PostgreSQL la fiecare cerere protejată. Parolele folosesc scrypt cu sare aleatoare. Există limitare de cereri în memorie și verificarea originii pentru cereri de modificare; pentru mai multe instanțe folosiți un storage comun pentru throttling și configurați proxy-ul de încredere în funcție de infrastructură. Programați ștergerea înregistrărilor expirate din `auth_sessions` și `auth_tokens`.

## Teste

```powershell
npm test
$env:TEST_DATABASE_URL='postgresql://hackstage:hackstage@localhost:5432/hackstage'
npm test
```

Fără `TEST_DATABASE_URL` rulează testele criptografice. Cu variabila setată rulează și testul HTTP cu PostgreSQL real, într-o schemă temporară separată, eliminată la final: înregistrare, duplicate, validări, confirmare, login, sesiune, resetare, invalidarea sesiunilor, logout și origini nepermise. Portul 3001 trebuie să fie liber. Emailurile testelor folosesc transportul local, fără trimitere către persoane reale.

## Configurația locală pregătită în această sesiune

Pe acest calculator există o instanță PostgreSQL izolată în `.local-postgres/`, pe portul **55432**, cu parolă aleatoare în `backend/.env`. Migrarea este aplicată. Nu afectează serviciile PostgreSQL existente. După repornirea calculatorului, pornește instanța astfel:

```powershell
& 'C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe' -D .local-postgres -l .local-postgres/server.log -o '-p 55432 -h 127.0.0.1' start
```


Pentru oprire: `pg_ctl.exe -D .local-postgres stop`. Datele locale ?i fi?ierele cu secrete sunt ignorate de Git. Colegii folosesc propriul `.env` ?i Docker sau propriul PostgreSQL.

## Conectare YouTube

Activează YouTube Data API v3 într-un proiect Google Cloud și creează un client OAuth de tip Web application. Configurează ecranul de consimțământ și adaugă contul Google la utilizatorii de test dacă aplicația este în modul Testing.

Înregistrează `http://localhost:5173/api/creator/youtube/callback` ca redirect URI pentru dezvoltare. În producție folosește adresa HTTPS prin aceeași origine ca frontendul, astfel încât callback-ul să primească sesiunea aplicației. Configurează `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET` și `YOUTUBE_REDIRECT_URI` în `backend/.env`, aplică migrările și repornește backendul.

Din Conturi sociale, selectează „Autorizează YouTube și importă statistici”. Aplicația cere acces doar pentru citire și salvează canalul și statisticile importate în PostgreSQL. Pentru actualizare, repetă autorizarea. Aplicația nu păstrează tokenurile Google.

## Conectare Instagram, TikTok și Facebook

Configurează câmpurile CLIENT_ID, CLIENT_SECRET și REDIRECT_URI cu prefixul platformei din backend/.env.example. Pentru TikTok, CLIENT_ID este cheia aplicației (Client key).

În portalul furnizorului, înregistrează URL-ul HTTPS al aplicației urmat de /api/creator/social-oauth/PLATFORMA/callback. Înlocuiește PLATFORMA cu instagram, tiktok sau facebook. Callback-ul trebuie să folosească aceeași origine ca frontendul pentru a primi sesiunea.

| Platformă | Produs și permisiuni |
| --- | --- |
| Instagram | Instagram API with Instagram Login, instagram_business_basic, cont profesional |
| TikTok | Login Kit Web, user.info.basic, user.info.profile, user.info.stats |
| Facebook | Facebook Login, pages_show_list, pages_read_engagement. Selectează o singură Pagină administrată la autorizare. |

Acordă acces conturilor de test în portalurile furnizorilor. Pentru lansare, obține aprobările necesare pentru permisiunile cerute. Aplică migrările și repornește backendul. Din Conturi sociale, autorizează platforma și verifică profilul și statisticile importate. Pentru actualizare, repetă autorizarea. Tokenurile furnizorilor nu sunt păstrate.
