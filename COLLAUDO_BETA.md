# Bike4City BikeFit · 1.0.0-beta.1

APS BIKE4CiTY ETS · InControPedale

## Destinazione

Prima versione per prove supervisionate in ciclofficina. I risultati geometrici sono orientativi. Restano da verificare la ripetibilità con persone reali e l’uso su dispositivi fisici. Evitare decisioni cliniche o regolazioni basate su una singola misura.

## Avvio rapido

Estrarre lo ZIP della PWA in una cartella dedicata e aprire il terminale in quella cartella, dove si trova index.html. Su un PC con Python 3 eseguire:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Su Windows con il launcher Python usare `py -m http.server 4173 --bind 127.0.0.1`. Visitare http://127.0.0.1:4173/ in un profilo normale dedicato alla prova. Verificare la versione nel piè di pagina. Attendere **Pronta offline**. Per fermare il server premere Ctrl+C. Usare sempre lo stesso indirizzo, compresa la porta. Per i telefoni serve un’origine HTTPS attendibile sul dispositivo. Non sono stati configurati servizi di hosting.

## Protocollo pratico

| Prova | Procedura | Cosa registrare |
|---|---|---|
| Primo accesso | Installare con rete attiva. Chiudere e riaprire dall’icona in modalità aereo. | Modello dispositivo, sistema, browser, tempo di apertura, eventuali errori |
| Isolamento | Creare due profili anonimi e due bici per profilo. Ricaricare e cambiare ciclista. | Eventuali dati mancanti o associati al profilo errato |
| Vista laterale | Con la bici stabilizzata, acquisire tre foto riposizionando la camera tra le prove. Verificare lato, pedivella e punti. | Flessione ginocchio e angolo interno su ogni scatto, prima e dopo correzione manuale |
| Altre viste | Centrare anteriore e posteriore, poi provare una ripresa volutamente obliqua senza confermare le condizioni. | Punti sovrapposti, scostamenti apparenti e messaggi di qualità |
| Rullo | Riprendere quattro o più giri regolari. Confrontare i giri individuati con il conteggio visivo nello stesso intervallo. | Giri completi, campioni esclusi, fotogrammi ai punti alti e bassi |
| Senza rullo | Usare un’area piana chiusa al traffico e camera fissa fuori dalla traiettoria. Confrontare un passaggio centrale e uno incompleto. | Campione scelto, visibilità, variazione della scala, motivi di rifiuto |
| Report | Salvare una coppia prima/dopo per la stessa bici. Provare 710 e 705 mm come dati fittizi. Scaricare PDF e JSON. | Differenza −5 mm, accenti leggibili, assenza di nome e media |
| Accessibilità | Navigare da tastiera, con lettore di schermo e ingrandimento al 200%. Correggere un punto con le frecce. | Controlli irraggiungibili, focus perso, etichette ambigue |
| Chiusura | Eliminare i profili di prova e i download. Chiudere e riaprire. | Assenza di dati residui nelle schermate |

Usare inizialmente dati sintetici. Per le prove con volontari concordare il trattamento e la cancellazione delle immagini. Evitare nomi e informazioni sanitarie nelle note. La galleria del dispositivo e la cartella dei download restano separate dall’archivio dell’app.

## Come interpretare le prove

Per ogni posa registrare separatamente il risultato automatico, quello corretto e la lettura indipendente di un operatore competente. Calcolare la differenza in gradi per ogni coppia confrontabile e l’escursione fra le tre ripetizioni. Evitare di confrontare le soglie statiche con i minimi dinamici. Documentare anche i casi in cui il sistema non riconosce i punti. Non è stato stabilito un errore clinicamente accettabile.

Fermare il collaudo se si osservano perdita di dati, sovrascrittura di sessioni, invio di dati personali, errori di lato sistematici o suggerimenti di regolazione incompatibili con i controlli previsti. Annotare i passi per riprodurre il problema senza allegare media personali.

## Scheda di segnalazione

- Versione e dispositivo
- Browser e modalità online o offline
- Codice anonimo della prova e modalità di acquisizione
- Passaggi eseguiti
- Risultato atteso e risultato osservato
- Ripetizioni, eventuali correzioni e controlli di qualità
- Impatto sulla sicurezza, sulla privacy o sulla possibilità di procedere

## Esito del collaudo tecnico della build 1e34161b521a5671f528

Ambiente di prova Linux, Node 24.22.3 e Chromium 156.0.8078.79. Solo profili, immagini e filmati sintetici.

- Build superata con 18 risorse verificate oltre al service worker. Vite segnala dimensioni elevate del modulo PDF e avvisi sulle direttive della libreria di icone. La prima preparazione offline richiede circa 22 MB prima della compressione.
- 38 test unitari superati. Il calcolo dell’angolo interno con atan2 è stato verificato anche rispetto al prodotto scalare normalizzato e arccos su 360 direzioni.
- Prove Chromium offline superate a 360, 768 e 1366 px, inclusi analisi locali, archivio, PDF e JSON. Verificati i requisiti di installabilità, il passaggio a una versione nuova e il rifiuto di un modello incompleto.
- Prova touch simulata a 320 px superata con errore IndexedDB iniziale, video illeggibile, incoerenza degli angoli e conflitto di salvataggio tra finestre.
- Controlli automatici axe-core sulle viste di prova superati. La verifica non costituisce certificazione WCAG.

Non sono stati verificati con questo collaudo sensori, fotocamera e vincoli di memoria di un telefono reale, accuratezza biomeccanica, lettori di schermo fisici o compatibilità con tutti i codec e i browser.
