# Facturare de test

Autentifică-te cu Luna și deschide [Facturi și tranzacții](http://localhost:5173/brand/billing).

| Câmp | Date de test |
|---|---|
| Denumire companie | Luna Test SRL |
| Cod fiscal | TEST-12345 |
| Email de facturare | facturare@example.test |
| Adresă de facturare | Strada Test 10, București |

| Test | Acțiune | Rezultat |
|---|---|---|
| Salvare | Completează formularul, apasă Salvează datele și reîncarcă pagina | Câmpurile păstrează datele. |
| Validare | Introdu emailul `luna` sau lasă adresa goală | Formularul nu se salvează. |
| Emitere | În [Credite și achiziții](http://localhost:5173/brand/credits) confirmă Starter, apoi revino în Facturi și tranzacții | Apare o singură confirmare nouă cu +50 de credite. Documentul arată 0 RON încasat. |
| PDF | Apasă Imprimă / salvează PDF și alege Salvare ca PDF în dialogul browserului | Documentul include numărul TEST, datele firmei și detaliile operațiunii. |
| Istoric | Schimbă denumirea în Luna Test Actualizat, salvează și deschide același document | Documentul vechi afișează Luna Test SRL. O încărcare nouă preia denumirea actualizată. |
| Izolare | Autentifică-te cu Iris într-o fereastră privată | Registrul Luna lipsește. |
| Dublare | Retrimite aceeași cerere de încărcare cu același identificator | Soldul și registrul se actualizează o singură dată. |

Migrarea completează registrul pentru încărcările anterioare folosind denumirea disponibilă în profilul brandului. Confirmările sunt de test, fără valoare fiscală.
