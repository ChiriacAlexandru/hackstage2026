# Deploy pe Coolify

## Deploy separat pe hackstage.contiq.ro

1. Creează în DNS două înregistrări **A** către IP-ul serverului Coolify pentru `be.hackstage.contiq.ro` și `hackstage.contiq.ro`. Folosește HTTPS pentru ambele aplicații.
2. În Coolify, creează și pornește o resursă **PostgreSQL 17** pe aceeași destinație ca backendul. Copiază **Postgres URL (internal)**. [Documentația PostgreSQL în Coolify](https://coolify.io/docs/databases/postgresql)
3. Creează două aplicații din repository-ul Git, pe ramura `main`, cu build pack **Dockerfile**. Păstrează **Base Directory** la `/` pentru ambele aplicații, deoarece npm workspaces folosește lockfile-ul din rădăcină. [Documentația Coolify pentru Dockerfile](https://coolify.io/docs/applications/builds/dockerfile)

| Setare | Backend | Frontend |
| --- | --- | --- |
| Dockerfile Location | `/backend/Dockerfile` | `/frontend/Dockerfile` |
| Ports Exposes | `3000` | `80` |
| Domeniu | `https://be.hackstage.contiq.ro` | `https://hackstage.contiq.ro` |
| Port intern pentru domeniu | `3000` | `80` |

4. Configurează variabilele de runtime ale backendului și apasă **Deploy** la backend.

| Variabilă | Valoare |
| --- | --- |
| `DATABASE_URL` | URL-ul intern copiat din resursa PostgreSQL |
| `FRONTEND_URL` | `https://hackstage.contiq.ro`, fără slash final |
| `RESEND_API_KEY` | Cheia API din Resend |
| `EMAIL_FROM` | De exemplu `Hackstage <auth@contiq.ro>`, dacă domeniul expeditorului este verificat în Resend |
| `EMAIL_TRANSPORT` | `resend` |

5. Verifică dacă logurile backendului afișează `Database migrations complete.`, apoi deschide `https://be.hackstage.contiq.ro/api/marketplace/stats`. Ar trebui să primești JSON.
6. Apasă **Deploy** la frontend. Dockerfile-ul folosește implicit `https://be.hackstage.contiq.ro/api` pentru toate apelurile, inclusiv autentificarea. Pentru a schimba adresa, setează `VITE_API_BASE_URL` ca variabilă de build și reconstruiește imaginea.
7. Deschide `https://hackstage.contiq.ro/login` și testează înregistrarea, confirmarea prin e-mail și autentificarea. Pentru OAuth, folosește căile de callback din tabelul de mai jos pe domeniul `https://be.hackstage.contiq.ro`.

## Deploy cu Docker Compose pe un singur domeniu

Stackul de producție din `compose.coolify.yaml` pornește Nginx cu frontendul React, API-ul NestJS și PostgreSQL 17. Coolify publică serviciul `web`. Nginx trimite cererile de sub `/api` către backend pe rețeaua Docker și servește aplicația React când deschizi direct o rută precum `/login`.

## 1. Pregătește repository-ul și domeniul

1. Fă commit și push fișierelor de deploy și al codului aplicației pe ramura pe care o vei publica. Coolify construiește din commitul disponibil în repository.
2. În DNS, adaugă un record **A** pentru `app.exemplu.ro` către IP-ul public al serverului Coolify. Verifică dacă porturile TCP 80 și 443 ajung la proxy-ul Coolify. [Documentația Coolify pentru domenii](https://coolify.io/docs/core/networking/domains)
3. În Resend, verifică domeniul expeditorului și creează o cheie API. Backendul cere configurarea Resend la pornirea în producție pentru e-mailurile de verificare și resetare a parolei.

## 2. Adaugă aplicația în Coolify

1. În proiectul Coolify, adaugă o aplicație din repository-ul Git. Pentru un repository privat, folosește o integrare GitHub App sau o cheie de deploy cu acces la repository.
2. Selectează ramura și **Docker Compose** la **Build Pack**. Lasă **Base Directory** la `/` și setează **Docker Compose Location** la `/compose.coolify.yaml`. Salvează și încarcă definiția Compose.
3. În **Domains**, adaugă `https://app.exemplu.ro` pentru serviciul `web`, cu portul intern `80`. Dacă interfața cere un singur câmp, folosește `https://app.exemplu.ro`, deoarece portul intern implicit este 80. Activează redirecționarea HTTP către HTTPS. [Documentația Coolify pentru aplicații Docker Compose](https://coolify.io/docs/applications/builds/docker-compose)

## 3. Completează variabilele în Coolify

În **Environment Variables**, setează la runtime valorile de mai jos. În exemple, înlocuiește domeniul cu cel ales la pasul anterior.

| Variabilă | Valoare |
| --- | --- |
| `FRONTEND_URL` | `https://app.exemplu.ro`, fără slash final. |
| `POSTGRES_PASSWORD` | Parolă aleatorie în format hexazecimal, de exemplu generată cu `openssl rand -hex 32`. Compose o include în URL-ul PostgreSQL. |
| `RESEND_API_KEY` | Cheia API din Resend. |
| `EMAIL_FROM` | De exemplu `Hackstage <auth@exemplu.ro>`, cu o adresă de pe domeniul verificat în Resend. |

`VITE_APP_NAME` este opțională, are valoarea implicită `Marketplace` și este folosită la build. Activează disponibilitatea la build pentru această variabilă dacă interfața afișează opțiunea. Reconstruiește frontendul când îi schimbi valoarea. [Documentația Coolify pentru variabile](https://coolify.io/docs/applications/configuration/environment-variables)

Pentru AI Studio, configurează `OPENAI_API_KEY` pentru scenarii, `OPENAI_API_KEY` și `FAL_KEY` pentru generarea video, respectiv `MISTRAL_API_KEY` și `MISTRAL_CREATOR_VOICES` pentru vocile autorizate. `MISTRAL_CREATOR_VOICES` primește un obiect JSON cu UUID-urile creatorilor drept chei și ID-urile vocilor drept valori.

Pentru OAuth, setează perechile `*_CLIENT_ID` și `*_CLIENT_SECRET` și înregistrează la furnizor același URL pe care îl setezi în variabila `*_REDIRECT_URI`.

| Variabilă | URL de callback |
| --- | --- |
| `YOUTUBE_REDIRECT_URI` | `https://app.exemplu.ro/api/creator/youtube/callback` |
| `INSTAGRAM_REDIRECT_URI` | `https://app.exemplu.ro/api/creator/social-oauth/instagram/callback` |
| `TIKTOK_REDIRECT_URI` | `https://app.exemplu.ro/api/creator/social-oauth/tiktok/callback` |
| `FACEBOOK_REDIRECT_URI` | `https://app.exemplu.ro/api/creator/social-oauth/facebook/callback` |

## 4. Publică și verifică

1. Apasă **Deploy**. Urmărește **Deployment Logs** și verifică în logurile backendului mesajul `Database migrations complete.`.
2. Deschide `https://app.exemplu.ro` și apoi `https://app.exemplu.ro/login` direct în browser. Verifică dacă ambele pagini se încarcă.
3. Rulează `curl -i https://app.exemplu.ro/api/auth/me`. Fără o sesiune activă, API-ul trebuie să răspundă cu `401` și JSON.
4. Înregistrează un cont de test, deschide linkul primit prin e-mail, apoi autentifică-te pe domeniul public.

PostgreSQL păstrează datele în volumul `postgres_data` între redeploy-uri. Păstrează volumul la redeploy și fă un backup înainte de actualizări care modifică schema. Stiva pornește cu o bază nouă dacă volumul este gol. Pentru a publica date existente, restaurează un backup al bazei sursă înainte de a deschide aplicația utilizatorilor. Parola din `POSTGRES_PASSWORD` inițializează un volum gol. Pentru a o roti ulterior, actualizează și parola rolului PostgreSQL existent.
