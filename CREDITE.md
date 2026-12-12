# Credite

Autentifică-te cu Luna și intră în [Credite și achiziții](http://localhost:5173/brand/credits). Luna are 50 de credite din verificarea în browser. Iris pornește de la zero dacă nu a încărcat deja credite.

| Test | Ce faci | Rezultat |
|---|---|---|
| Anulare | Alege Starter și apasă Anulează | Soldul și istoricul rămân la fel. |
| Confirmare | Alege Growth → Confirm încărcarea de test → Adaugă creditele de test | Primești 170 de credite. De la 50 ajungi la 220 și apare o intrare +170. |
| Pachete | Încarcă Starter sau Scale | Soldul crește cu 50, respectiv 480 de credite. |
| Persistență | Apasă F5, apoi intră în Dashboard | Soldul și istoricul persistă. Dashboardul afișează același sold. |
| Izolare | Autentifică-te cu Iris într-o fereastră privată | Soldul și istoricul aparțin exclusiv contului Iris. |
| Cerere repetată | Rulează testul API | Două cereri simultane cu același identificator adaugă pachetul o singură dată. |

Din directorul backend, cu API-ul și PostgreSQL pornite și migrările aplicate:

```powershell
node test/campaigns.local.cjs --credits
```

Rezultatul așteptat este `Credit API checks passed`. Testul folosește conturi temporare.

Încărcarea funcționează în development. Prețurile sunt orientative. Plățile, facturile, expirarea și debitarea pentru AI Studio sunt în afara fluxului implementat. Mesageria din colaborări rămâne gratuită.
