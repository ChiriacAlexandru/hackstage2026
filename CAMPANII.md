# Testarea campaniilor de brand

## Acces

În [Autentificare](http://localhost:5173/login) introdu emailul și parola brandului Luna. Apasă **Autentifică-te**, apoi **Deschide panoul brand**. Din meniul lateral alege [Campanii publicitare](http://localhost:5173/brand/campaigns). Folosește o fereastră privată pentru al doilea brand, Iris.

Conturile locale de test au emailul confirmat. Dacă ai schimbat baza sau vrei un set nou, rulează din rădăcina proiectului, cu API-ul pornit și baza locală migrată, în modul development.

```powershell
npm.cmd run build -w backend
Set-Location backend
node test/campaigns.local.cjs --accounts
```

În terminal primești emailurile `first` (Luna), `second` (Iris), `creator` și parola comună `password`. Comanda creează conturi noi la fiecare rulare. Folosește-le numai local.

## Formular

Apasă [Creare campanie](http://localhost:5173/brand/campaigns/new). Completează prima coloană de exemple. Folosește selectorul de dată al browserului. Alege canalele prin clic și scrie fiecare livrabil pe un rând separat.

| Câmp | Campania A | Campania B |
|---|---|---|
| Nume campanie | Luna Fresh | Iris Weekend |
| Produs promovat | Ser hidratant | Cafea boabe |
| Obiectiv | Lansare produs | Conversii |
| Tip campanie | Hibrid | Reclame AI |
| Data de început | 10 ianuarie 2027 | 1 februarie 2027 |
| Data de final | 31 ianuarie 2027 | 14 februarie 2027 |
| Buget total (RON) | 2500 | 500 |
| Public țintă | Persoane de 18–30 ani din România | lasă gol |
| Canale de distribuție | Instagram și TikTok | YouTube și Facebook |
| Brief | Arată cum aplici serul dimineața, în lumină naturală. | Prezintă prepararea cafelei și codul WEEKEND. |
| Livrabile | 1 Reel ↵ 2 Stories | lasă gol |
| Buton | Salvează ca draft | Lansează campania |

## Verificări în ordine

| Acțiune | Rezultat așteptat |
|---|---|
| Salvează A ca draft și apasă F5 | Vezi Draft, cele două canale, două livrabile distincte și datele introduse. |
| Editează draftul → schimbă bugetul la 2800 → Salvează ca draft | Se păstrează adresa paginii. În lista Draft apare o singură campanie A cu noul buget. |
| Detalii campanie → Activează | Starea devine Activă. Editarea dispare. Verifică fila Active și secțiunea Campanii active din dashboard. |
| Pune pe pauză → Înapoi la campanii → În pauză | A apare în această filă și dispare din Active. |
| Detalii campanie → Activează | A revine în Active. |
| Finalizează → Anulare | A rămâne activă. |
| Finalizează → OK → F5 | A este în Finalizate, fără acțiuni de reactivare sau editare. Poți finaliza și direct din pauză. |
| Creează B din același cont și apasă Lansează campania | B este direct activă, cu bugetul minim acceptat. Nu apar câmpurile opționale goale. |
| Verifică Toate și fiecare filă | A și B apar împreună în Toate. Numerele includ și campaniile existente. O filă fără rezultate afișează mesajul de listă goală. |
| Copiază adresa detaliilor B și deschide-o ca Iris | B lipsește din lista Iris. Accesul direct returnează 404. |
| Deschide lista fără sesiune, apoi cu rolul creator | Fără sesiune ajungi la login. Creatorul nu are acces la campaniile brandului. API-ul răspunde cu 401, respectiv 403. |

## Date invalide

În formularul A modifică un singur câmp pe rând, încearcă salvarea și restabilește valoarea validă. Formularul trebuie să rămână deschis și lista să nu primească o înregistrare nouă.

| Câmp | Valoare respinsă |
|---|---|
| Nume | Lu sau numai spații |
| Produs | gol |
| Buget | 499 sau 500,123 (trei zecimale) |
| Data de final | 9 ianuarie 2027, înainte de început. Aceeași zi cu începutul este acceptată. |
| Canale | deselectează toate canalele |
| Brief | Prea scurt |
| Livrabile | 31 de rânduri completate sau un rând peste 300 de caractere |

## Test API repetabil

Din directorul backend rulează `node test/campaigns.local.cjs`. Testul folosește portul 3000 și conturi proprii pe care le elimină la final. Rezultatul așteptat este `Campaign API checks passed`. Include încercări de modificare din alt cont și tranziții interzise (409). Dacă primești 429 după multe încercări rapide, așteaptă un minut înainte de reluare.

Activarea schimbă manual starea în aplicație. Datele nu programează publicări, iar bugetul este planificat. Nu se trimit invitații, nu se debitează bani și nu se publică reclame pe rețelele sociale.
