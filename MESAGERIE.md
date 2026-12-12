# Mesagerie

Folosește Luna în fereastra normală și Ana într-o fereastră privată, cu conturile de la Colaborări. Intră în Mesagerie din meniu sau apasă **Mesaje** pe cardul colaborării. Conversația este disponibilă de la trimiterea ofertei și păstrează istoricul după închiderea colaborării.

| Test | Ce faci | Rezultat |
|---|---|---|
| Trimitere | Luna → Mesagerie → Luna Studio, 1 Reel și 2 Stories. Scrie „Bună! Poți trimite prima versiune joi?” și apasă Trimite mesajul. | Mesajul apare cu autorul Tu și ora. |
| Răspuns | Ana → Mesagerie → aceeași colaborare → Actualizează. Răspunde „Da, o trimit joi înainte de ora 16.” | Ana vede întrebarea. După Actualizează, Luna vede răspunsul. |
| Persistență | Apasă F5 în ambele ferestre. | Aceeași conversație și mesajele ei rămân vizibile. |
| Validare | Introdu numai spații. | Butonul este dezactivat. Limita este de 2.000 de caractere, validată și în API. |
| Izolare | Autentifică-te cu Iris și deschide aceeași adresă de conversație. | Colaborarea nu poate fi selectată. API-ul returnează 404 pentru citire și trimitere. |
| Istoric | Deschide o conversație cu mai mult de 50 de mesaje și apasă Mesaje mai vechi. | Se adaugă mesajele anterioare în ordine cronologică. |

Mesajele sunt text și sunt stocate în PostgreSQL. Actualizarea între sesiuni se face manual. Trimiterea dintr-o colaborare existentă este gratuită. Atașamentele, notificările și inițierea conversațiilor din afara unei colaborări sunt în afara acestui flux.
