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

Modulele implementate folosesc exclusiv API-urile reale. Frontendul nu mai include date demonstrative sau un comutator pentru mock-uri. Modulele fara backend afiseaza indisponibilitatea.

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

Pentru oprire: `pg_ctl.exe -D .local-postgres stop`. Datele locale și fișierele cu secrete sunt ignorate de Git. Colegii folosesc propriul `.env` și Docker sau propriul PostgreSQL.

## AI Studio

SDK oficial OpenAI, Responses API, `store:false`, Structured Outputs și Zod, conform [documentației oficiale](https://developers.openai.com/api/docs/guides/structured-outputs). Model implicit: [gpt-4.1-mini](https://developers.openai.com/api/docs/models/gpt-4.1-mini); modelul efectiv este configurabil, iar cel raportat de furnizor este păstrat în baza de date.

În `backend/.env`, exclusiv pe server:

```dotenv
OPENAI_API_KEY=
OPENAI_SCRIPT_MODEL=gpt-4.1-mini
OPENAI_SCRIPT_TIMEOUT_MS=60000
OPENAI_SCRIPT_MAX_OUTPUT_TOKENS=6000
OPENAI_IMAGE_MODEL=gpt-image-2.6-sunburst
MISTRAL_API_KEY=
MISTRAL_CREATOR_VOICES='{"<UUID_CONT_CREATOR>":"<VOICE_ID_MISTRAL>"}'
FAL_KEY=
```

Modificările de environment necesită repornirea backendului. O cheie lipsă sau o eroare OpenAI nu împiedică salvarea campaniei; scenariul ajunge în `FAILED`, cu un cod de eroare sigur pentru client. Nu se returnează conținut inventat drept rezultat AI.

### Flux de verificare

1. Intră ca brand și completează identitatea din `/brand/settings`: descriere, ton și public. Datele fiscale/de contact nu sunt trimise modelului.
2. În `/brand/products`, creează un produs cu nume, descriere factuală, beneficii, categorie, preț, public și URL imagine opțional.
3. Creează o campanie AI/hibridă prin formularul existent: produs, brief, canale, limbă, durată, format, ton, CTA și restricții. Un draft nu pornește automat OpenAI. Lansarea creează un job durabil pentru scenariul general.
4. Revino la produse și apasă **Vezi prompt**. Selectează campania și varianta generală sau colaborarea. Pollingul urmărește generarea activă; erorile permit regenerare manuală.
5. Editează în taburile Scenariu, Audio, Imagine, Video și Scene. Pentru mai multe scene, textele/prompturile complete sunt derivate din scene și se editează individual. Salvarea crește versiunea; originalul rămâne păstrat. Verifică persistența după refresh.
6. **Regenerează cu AI** acceptă instrucțiuni și poate folosi versiunea salvată ca referință. Dacă acordul pentru identitatea creatorului nu mai este valid, referința personalizată este omisă. Istoricul păstrează toate versiunile; restaurarea creează o versiune nouă.
7. Pentru eligibilitate video, selectează în campanie un creator real cu email verificat. Creatorul acceptă invitația în `/creator/requests`, semnează acordurile separate în `/creator/licenses` și aprobă versiunea scenariului din `/creator/approvals`.
8. Selectează colaborarea în editor. Dacă scenariul a fost generat înainte de acord, regenerează-l în contextul autorizat și cere aprobarea versiunii curente. Creatorul trebuie să aibă o fotografie de profil și un ID de voce Mistral asociat pe server.
9. Apasă **Generează video**. Mistral sintetizează textul aprobat, OpenAI editează fotografia pentru cadrul publicitar, iar Kling AI Avatar v2 pe fal.ai randează o singură secvență sincronizată cu vocea. MP4-ul este salvat în PostgreSQL și poate fi redat din **AI Studio → Reclame video** pentru versiunea curentă autorizată.

Acceptarea altei campanii, colaborările clasice, acordurile revocate/expirate, restricțiile creatorului și schimbările de context nu autorizează producția. Aprobarea este legată de versiunea și hash-ul exact al scenariului; salvările ulterioare cer o aprobare nouă. Aprobarea scenariului nu reprezintă aprobarea publicării unui videoclip final.

### Migrații și consistență

- `002_ai_studio.sql`: extinde profilurile existente și adaugă `products`, `campaigns`, `collaborations`, `ai_licenses`, `ai_advertisement_scripts`, `ai_script_versions`, `ai_generation_jobs`, `ai_script_approvals`.
- `003_ai_integrity.sql`: amprente pentru idempotency, decizii de aprobare/respingere și trigger comun de invalidare.
- `004_brand_context.sql`: persistă setările existente ale brandului, fără duplicarea identității din `users`.
- `022_ai_video.sql`: stochează coada de producție video, referința către jobul fal.ai și fișierul MP4.

Aplicare: `npm run db:migrate`. Runnerul aplică incremental migrațiile într-o tranzacție cu advisory lock.

Un produs poate avea mai multe campanii; o campanie, mai multe colaborări. Există un scenariu general și variante per colaborare. Snapshotul trimis modelului, hash-ul contextului, răspunsul original și conținutul editabil sunt separate. Scenele sunt sursa de adevăr pentru dialog și prompturile agregate. Backendul validează durata, ordinea, continuitatea, limba configurată, canalele, limitele de lungime și bugetul discursului.

Joburile sunt revendicate atomic din PostgreSQL (`SKIP LOCKED`), fără tranzacții deschise în timpul OpenAI. Un singur job activ este permis pe scenariu. Un proces întrerupt nu reapelează automat un job cu rezultat incert: lease-ul expiră, istoricul rămâne, iar brandul poate reîncerca explicit. Lipsa unui job după salvarea campaniei este recuperată de worker. SDK-ul are un retry pentru erori temporare, timeout și termen total de anulare. Logurile conțin ID, model, durată, tokeni și coduri de eroare, fără chei sau textul privat al campaniei.

Generarea/regenerarea are limită de 5 cereri/minut/endpoint/IP. Pentru mai multe instanțe, storage-ul de throttling trebuie partajat; coada PostgreSQL este deja comună.

### Endpointuri AI Studio

Prefix `/api`, sesiune brand obligatorie. `Idempotency-Key` (1–128 caractere: litere, cifre, `.`, `_`, `:`, `-`) este obligatoriu la creare campanie, generare și regenerare; alt payload cu aceeași cheie produce 409. Generarea returnează `{id}`, apoi clientul citește starea prin GET. Contextul OpenAI este construit server-side din PostgreSQL.

| Metodă | Rută | Date |
|---|---|---|
| POST | `/ai-studio/scripts/generate` | campaignId, productId, collaborationId?, additionalInstructions? |
| GET | `/ai-studio/scripts` | statusuri pentru cardurile produselor brandului |
| GET | `/ai-studio/products/:productId/scripts` | scenariile campaniilor și colaborărilor produsului |
| GET | `/ai-studio/scripts/:id` | conținut, original, snapshot, status, model/tokeni și eligibilitate |
| PATCH | `/ai-studio/scripts/:id` | expectedVersion, content (patch validat complet după aplicare) |
| POST | `/ai-studio/scripts/:id/regenerate` | expectedVersion?, additionalInstructions?, preserveManualChanges |
| GET | `/ai-studio/scripts/:id/versions` | conținut, autor, sursă și dată per versiune |
| POST | `/ai-studio/scripts/:id/versions/:version/restore` | expectedVersion |
| GET | `/ai-studio/scripts/:id/video-eligibility?collaborationId=UUID` | motiv explicit când producția nu este permisă |
| POST | `/ai-studio/scripts/:id/generate-audio` | collaborationId, scriptVersion; returnează audioBase64 |
| POST | `/ai-studio/scripts/:id/generate-video` | collaborationId, scriptVersion; returnează jobul de producție |
| GET | `/ai-studio/scripts/:id/video` | collaborationId, scriptVersion; statusul jobului |
| GET | `/ai-studio/videos` | reclamele video ale brandului pentru versiunile curente |
| GET | `/ai-studio/videos/:id/file` | MP4 cu acces condiționat de eligibilitate |

API-uri fundamentale, cu autentificarea existentă:

- Brand: `GET/PUT /brand/settings`; `GET/POST /brand/products`; `PUT/DELETE /brand/products/:id`; `GET/POST /brand/campaigns`; `GET/PATCH /brand/campaigns/:id`; `GET /brand/influencers` (creatori reali cu email verificat).
- Creator: `GET /creator/requests`; `POST /creator/requests/:id/respond`; `GET /creator/licenses`; `POST /creator/licenses/:id/consent`; `POST /creator/licenses/:id/revoke`; `GET/PUT /creator/restrictions`; `GET /creator/approvals`; `POST /creator/approvals/<scriptUUID>:<collaborationUUID>` cu `decision`, `version`, `reason?`.

Resursele altui brand răspund cu 404, rolurile nepermise cu 403, iar conflictele de versiune cu 409.

### Fișiere relevante

- `backend/src/ai-studio/`: modul, controller, serviciu, DTO-uri, schema Zod, system prompt versionat, provider OpenAI, context, worker, management versiuni, eligibilitate și contractele pipeline-ului viitor.
- `backend/src/business/`: modul, controller, serviciu și scheme pentru resursele reale necesare AI Studio.
- `backend/src/migrations/002_ai_studio.sql`, `003_ai_integrity.sql`, `004_brand_context.sql`; `backend/src/migrate.ts`, `app.module.ts`, `auth.controller.ts`.
- `frontend/src/features/brand/ai-studio/api.ts`, `PromptEditor.tsx`; paginile `Products.tsx`, `CampaignNew.tsx`, `AiStudio.tsx`, `Onboarding.tsx`; clienții API și tipurile brand/creator.
- `frontend/src/features/creator/pages/Requests.tsx`, `Licenses.tsx`, `Approvals.tsx` pentru acceptare, consimțământ și aprobarea versiunii.
- `frontend/src/shared/components/Modal.tsx`, `Tabs.tsx`: modal mare, footer vizibil, modaluri suprapuse și taburi pe alb.
- `backend/test/ai-schema.test.ts`, `ai-integration.test.ts`, `fixtures/script.ts`, `ui-server.ts`; `backend/scripts/live-ai-smoke.ts`; `frontend/tests/ai-studio.spec.ts`, `teardown.ts`, `playwright.config.ts`.
- `backend/.env.example`, package files/lockfile, `frontend/vite.config.ts`, `eslint.config.mjs`, `.prettierrc.json`, `.gitignore` și README.

### Verificări

```powershell
npm run db:migrate
npm run lint
npm run build
# PostgreSQL de dezvoltare, cu drept CREATE SCHEMA:
$env:TEST_DATABASE_URL='postgresql://user:password@localhost:5432/database'
npm test
npm run test:ui
# Apeluri reale OpenAI, cu costul aferent modelului configurat:
npm run test:ai:live
```

Testele folosesc scheme PostgreSQL temporare. Doar providerul OpenAI este înlocuit în testele automate; resursele, autorizarea, API-urile și persistența sunt reale. Testul live efectuează generare și regenerare reale, verifică editarea și istoricul, apoi elimină exclusiv schema sa. Testul de browser folosește Chrome local (`channel:chrome`), porturile 3002/5174 și verifică produs/campanie, cele șase taburi, refresh, dirty guard, restaurare, regenerare și viewporturi 1440/390/320 px. Capturi: `frontend/test-results/`, ignorat de Git.

Etapa următoare implementează providerii din `pipeline.ts`: imagini OpenAI cu referințe autorizate, TTS și durata reală, Kling/fal.ai, lip-sync, FFmpeg, stocarea fișierelor, progresul joburilor media și review separat al rezultatului final. În prezent nu există apeluri către aceste servicii și nu se creează rezultate video false.


## Integrarea branchurilor alex, stefania si feature/platform-modules

Main foloseste un singur model pentru produse, campanii si colaborari: tabelele AI Studio. Modulele de colaborari clasice, mesaje si venituri refera aceleasi UUID-uri. Rutele /brand/campaigns sunt administrate de BusinessController; vechiul CampaignController este pastrat ca sursa de referinta, dar nu este inregistrat. Migrarea nu executa vechile CREATE TABLE campaigns/collaborations din 002-campaigns.sql si 003-collaborations.sql. Pentru instalatiile feature existente, pastreaza tabelele originale cu prefixul legacy_platform_, transfera datele in modelul comun si muta referinta mesajelor la colaborarile integrate.

Ruleaza `npm install` si `npm run db:migrate` dupa checkout. Runnerul pastreaza istoricul numeric vechi, iar `module_migrations` identifica modulele dupa nume, evitand suprapunerile numerice dintre branchuri. Detecteaza modulele deja instalate, importa produsele din catalogul anterior si poate fi rulat repetat. Produsele existente in catalog sunt pastrate si in sursa originala.

Flux clasic: profil creator publicat si email confirmat -> produs brand -> campanie clasica/hibrida activa -> oferta din Colaborari -> acceptare din Cereri -> mesaje -> livrare -> feedback/revizie -> aprobare -> suma contractuala vizibila in Venituri. Finalizarea campaniei cere inchiderea colaborarilor, iar bugetul nu poate cobori sub onorariile rezervate. Drafturile se editeaza din detaliile campaniei.

Flux AI: creatorul accepta invitatia, semneaza acordul specific colaborarii in Licentiere si aproba versiunea scenariului in Aprobari. Contractele independente din /licenses apar separat in aceeasi pagina a creatorului; ele nu acorda automat permisiune pentru AI Studio. Profilul brandului sincronizeaza descrierea, tonul si publicul cu datele folosite de AI.

Creditele si documentele de facturare folosesc PostgreSQL. Incarcarea creditelor este o simulare disponibila exclusiv cu NODE_ENV=development; nu exista procesare reala de plati. Productia video ramane neimplementata (501). OAuth necesita cheile din backend/.env.example. Statisticile si modulele fara backend afiseaza indisponibilitatea.

Validare integrare: `npm run lint`, `npm run build`, `npm test` cu TEST_DATABASE_URL si `npm run test:ui`. Testul HTTP acopera si fluxul complet de colaborare, mesageria, veniturile, bugetul si tranzitiile campaniei. Testele de browser verifica AI Studio si editarea drafturilor. Providerul AI este inlocuit in teste; nu se fac apeluri OpenAI platite.


## Frontend fara date demonstrative

Frontendul foloseste exclusiv API-urile reale. Store-ul local de prototip, seturile de profiluri/date fictive, Hub Demo, rutele dashboard/demo si comutatorul de stari simulate au fost eliminate. Configuratia VITE_USE_MOCK nu mai este folosita; datele vechi din browser sunt eliminate la pornire.

Marketplace-ul, profilurile, produsele, campaniile, colaborarile, mesajele, licentele si AI Studio folosesc datele serverului. Listele goale raman goale, iar erorile API nu produc date alternative. Analiza continutului/audientei, digital twin, matching AI, biblioteca media, notificarile, setarile creatorului si contactul afiseaza indisponibilitatea pana la implementarea backendului. Profilul creatorului se configureaza prin formularul real de profil.

Nu exista butoane pentru alimentari simulate, preturi/comisioane fictive sau incasari calculate in frontend. Creditele afiseaza soldul si istoricul primite de la server. Inregistrarile deja persistate in baza de date nu sunt sterse de aceasta modificare.
