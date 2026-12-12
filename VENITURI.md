# Venituri

Intră cu Ana în [Venituri](http://localhost:5173/creator/earnings). Pagina citește colaborările și licențele din PostgreSQL.

| Test | Ce faci | Rezultat |
|---|---|---|
| Colaborare finalizată | Alege Colaborări și caută Luna Studio, 1 Reel și 2 Stories | Apar 900 RON și starea Finalizată. Totalul pentru colaborări finalizate include această sumă brută. |
| Licență revocată | Alege Licențe și caută Ser Luna test | Apar 750 RON și starea Revocată. Suma lipsește din totalul acordurilor în desfășurare. |
| Ofertă nouă | Ca Luna, trimite către Ana o ofertă de 300 RON într-o campanie activă eligibilă. Ca Ana, apasă Actualizează | Suma intră în Oferte în așteptare. |
| Acceptare | Ca Ana, acceptă oferta în Cereri primite și actualizează Venituri | Suma se mută în Acorduri în desfășurare. |
| Acces brand | Încearcă ruta de creator ca Luna | Interfața protejează ruta, iar API-ul răspunde cu 403. |

Valorile sunt brute. Pagina urmărește ofertele și acordurile. Încasările, comisioanele, soldul de retras și transferurile bancare depind de implementarea plăților.
