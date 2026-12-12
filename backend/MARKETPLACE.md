# Marketplace și profiluri

Din backend rulează `npm run db:migrate` cu DATABASE_URL configurat, apoi `npm run build` și `npm start`. Migrarea 2 se aplică și peste o bază cu autentificarea deja instalată. Pentru testele HTTP setează TEST_DATABASE_URL către o bază de test și rulează `npm test`.

Toate rutele au prefixul /api și folosesc cookie-ul de sesiune. Trimite credentials: 'include' și Content-Type: application/json la scriere, inclusiv corpul {} la DELETE și la salvarea unui favorit.

| Metodă și rută | Utilizare |
| --- | --- |
| GET /creators, GET /brands | q, category (industrie pentru brand), limit (implicit 20, maxim 100), offset |
| GET /profiles/me, GET /profiles/:id | Profil cu linkurile sociale și ultimele 20 de oferte |
| PATCH /profiles/me | displayName, bio, location, avatarUrl. Creatorii pot modifica username, mainPlatform, category. Brandurile pot modifica industry și website. displayName actualizează și companyName. |
| PUT sau DELETE /profiles/me/socials/:platform | instagram, facebook, tiktok sau youtube. PUT primește url HTTPS pe domeniul platformei. |
| POST /products, POST /services | Produse pentru branduri, servicii pentru creatori |
| GET /marketplace | q, kind (product sau service), category, maxPriceBani, limit, offset |
| GET, PUT sau DELETE /marketplace/:id | PUT înlocuiește oferta. Doar proprietarul poate modifica sau șterge. |
| GET /favorites | Lista privată de profiluri și oferte salvate |
| PUT sau DELETE /favorites/profiles/:id, /favorites/listings/:id | Adaugă sau elimină un favorit |

Exemplu de ofertă pentru POST și PUT, cu prețul în bani (123 RON) și imageUrl opțional

```json
{"title":"Clip","description":"Reel","category":"beauty","priceBani":12300}
```
