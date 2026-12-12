# Colaborări clasice

## Pregătire

Deschide [Autentificare](http://localhost:5173/login) în două ferestre cu sesiuni separate. Folosește o fereastră normală pentru brandul Luna și una privată pentru creatoarea Ana. Cele două file ale aceleiași ferestre împart sesiunea. Folosește butonul **Actualizează** după o acțiune în cealaltă fereastră.

Campania locală [Luna Studio](http://localhost:5173/brand/campaigns/569daeb2-91ce-423a-9019-42751e4bf23f) are 4.500 RON. Exemplul finalizat cu Ana folosește 900 RON, deci inițial rămân 3.600 RON. Dacă folosești o altă bază, creează conturile cu instrucțiunile din [Campanii](CAMPANII.md). Alege creatorul nou după numele de utilizator din selector. Creează o campanie hibridă activă cu Instagram și TikTok pentru 10–31 ianuarie 2027 sau un interval viitor echivalent.

## T01 · Oferta

În [Colaborări clasice](http://localhost:5173/brand/collaborations) apasă **Ofertă nouă**. Poți intra și prin **Invită creator** din detaliile campaniei, care preselectează campania.

| Câmp | Ce introduci |
|---|---|
| Campanie | Luna Studio |
| Creator | ana (@ana2918cd) |
| Serviciu / livrabil | 1 Reel de 30 secunde |
| Platformă | Instagram |
| Buget propus (RON) | 800 |
| Termen livrare | 23 ianuarie 2027 |
| Brief și instrucțiuni | Filmează rutina de dimineață în lumină naturală. Include numele produsului și subtitrări. |

Apasă **Trimite oferta**. În Invitații apare oferta de 800 RON cu starea În așteptare. Deschide **Brief și instrucțiuni** și verifică textul. Încearcă **Ofertă nouă** pentru aceeași campanie. Bugetul disponibil trebuie să fi scăzut cu 800 RON, la 2.800 RON dacă ai pornit de la exemplul inițial.

## T02–T09 · Acceptare, livrare și aprobare

Urmărește cardul de 800 RON. Linkurile example.com sunt exemple pentru testarea trimiterii, fără fișiere video reale.

| Test | Unde și ce faci | Ce verifici |
|---|---|---|
| T02 | Ana → [Cereri primite](http://localhost:5173/creator/requests) → Noi → Acceptă oferta → Confirmă | Oferta trece în Acceptate și apare în [Colaborări](http://localhost:5173/creator/collaborations) la În lucru. |
| T03 | Luna → Actualizează → În lucru | Brandul vede starea nouă. Nu mai poate retrage invitația. |
| T04 | Ana → Colaborări → Trimite livrarea → introdu https://example.com/reel-v1 → Confirmă | Starea devine De verificat. |
| T05 | Luna → Actualizează → De verificat → Cere modificări → scrie „Mărește subtitrările în primele 5 secunde.” → Confirmă | Apare starea Modificări cerute. |
| T06 | Ana → Actualizează → Modificări cerute | Verifică textul feedbackului și prima adresă. |
| T07 | Ana → Trimite livrarea → introdu https://example.com/reel-v2 → Confirmă | Luna vede noul link după actualizare. Se păstrează ultimul feedback. |
| T08 | Luna → Aprobă livrarea → Înapoi, apoi repetă cu Confirmă | Înapoi nu schimbă starea. Confirmarea mută cardul în Finalizate. |
| T09 | Ana → Actualizează → Finalizate → F5 | Cardul și ultima adresă rămân vizibile. Acțiunile de livrare și aprobare dispar. |

## T10–T19 · Ramuri alternative și erori

Pentru refuz și retragere creează câte o ofertă nouă după închiderea celei anterioare. Poți refolosi datele T01 cu 300 RON.

| Test | Acțiune | Rezultat |
|---|---|---|
| T10 | Ana → Cereri primite → Noi → Refuză oferta → Confirmă | Refuzate pentru ambele conturi. Suma revine în bugetul disponibil. |
| T11 | Luna → Invitații → Retrage oferta → Confirmă | Retrase pentru ambele conturi. Ana nu mai poate accepta. Suma se eliberează. |
| T12 | Cât timp ai o invitație deschisă, repetă T01 | A doua ofertă pentru același creator și aceeași campanie este respinsă. |
| T13 | Introdu 299 RON, apoi o sumă peste bugetul disponibil | Salvarea este blocată în ambele cazuri. |
| T14 | Introdu termenul 1 februarie 2027, serviciul „AB” sau brief-ul „Test”, pe rând | Formularul nu se trimite. Termenul trebuie să fie în intervalul campaniei și cel puțin azi. |
| T15 | Caută o campanie draft, în pauză, finalizată, expirată sau exclusiv AI | Nu apare în selector. Sunt disponibile doar canalele campaniei alese. |
| T16 | Ana încearcă livrarea cu http://example.com/video | Este obligatoriu un URL HTTPS valid. |
| T17 | Luna încearcă să ceară modificări cu feedback „ok” | Minimum 3 caractere după eliminarea spațiilor marginale. |
| T18 | Luna încearcă finalizarea campaniei când există o invitație deschisă | Operația este blocată. Retrage invitația sau încheie colaborarea. |
| T19 | Autentifică-te cu Iris și deschide Colaborări clasice | Ofertele brandului Luna nu apar. API-ul refuză și modificările pe ID-ul altei persoane. |

## Verificare automată

În backend, cu API-ul pornit pe portul 3000 și baza locală migrată, rulează în PowerShell

```powershell
node test/campaigns.local.cjs --collaborations
```

Testul folosește două branduri și doi creatori temporari, apoi îi elimină împreună cu datele de test. Dacă se atinge limita de cereri, așteaptă automat înainte de o nouă încercare. Rezultatul așteptat este `Collaboration API checks passed`.

## Limite

Ofertele se transmit în aplicație. Nu se trimit emailuri și nu se efectuează plăți. Bugetul reprezintă o rezervare în evidența campaniei. Pauza campaniei oprește ofertele noi, iar colaborările existente continuă. După acceptare nu există anulare unilaterală. Termenul nu închide automat colaborarea. Se păstrează ultima adresă de livrare și ultimul feedback, fără istoric de versiuni.
