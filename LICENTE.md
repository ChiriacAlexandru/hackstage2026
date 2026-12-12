# Licențe pentru imagine și voce

Folosește contul Luna în fereastra normală și contul Ana într-o fereastră privată. Datele de acces sunt cele folosite la Colaborări. Apasă **Actualizează** după o acțiune în cealaltă fereastră.

## Cerere de licență

În pagina [Licențe brand](http://localhost:5173/brand/licenses) apasă **Solicită licență**.

| Câmp | Valoare |
|---|---|
| Creator | @ana2918cd |
| Produs promovat | Ser Luna Ianuarie |
| Teritoriu | România |
| Canal | Instagram |
| Data de început | 10 ianuarie 2027 |
| Data de expirare | 31 ianuarie 2027 |
| Taxă propusă | 750 RON |
| Drepturi | Bifează Imagine și Voce |

Apasă **Trimite cererea**. Verifică starea **De semnat** la Luna și în [Licențe creator](http://localhost:5173/creator/licenses) la Ana. Dacă datele exemplului au trecut, alege un interval viitor echivalent.

| Test | Acțiune | Rezultat |
|---|---|---|
| Acord incomplet | Ana bifează doar Imagine și condițiile | Cererea rămâne De semnat. |
| Acord complet | Ana bifează Imagine, Voce și condițiile, apoi apasă Acordă licența | Programată înainte de început, Activă în perioada selectată. |
| Persistență | Actualizează la Luna și apasă F5 la Ana | Starea și detaliile coincid. |
| Revocare | Ana apasă Revocă și confirmă | Revocată pentru ambele conturi. |
| Refuz | Luna trimite altă cerere, Ana apasă Refuză | Refuzată, fără drepturi acordate. |
| Doar imagine | Luna bifează doar Imagine la o nouă cerere | Ana vede acordul pentru imagine și condițiile, fără acord pentru voce. |
| Date invalide | Încearcă 499 RON, expirare înainte de început sau niciun drept bifat | Cererea este respinsă. |
| Expirare | Creează și acceptă o licență cu început și sfârșit azi | Activă până la sfârșitul zilei. A doua zi apare Expirată. |
| Izolare | Autentifică-te ca Iris și deschide Licențe | Cererea dintre Luna și Ana lipsește. |

## Test automat

Cu API-ul local pornit și migrările aplicate, rulează din directorul backend.

```powershell
node test/campaigns.local.cjs --licenses
```

Rezultatul așteptat este `License API checks passed`. Testul acoperă validări, izolarea conturilor, acordul incomplet, activarea, programarea, revocarea și refuzul.

Taxa este informativă. Modulul înregistrează acordul în aplicație. Plățile, reînnoirile și aplicarea drepturilor în AI Studio sunt în afara fluxului implementat.
