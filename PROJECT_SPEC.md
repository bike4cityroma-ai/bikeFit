# Specifica Bike4City BikeFit

Committente APS BIKE4CiTY ETS. Lo scopo è rendere accessibile una valutazione orientativa della postura, anche senza rullo, privilegiando il comfort e la sostenibilità della posizione. Lo strumento non è un dispositivo medico e non sostituisce un professionista.

## Fase 1

Home e dashboard in italiano, moduli responsive e profili indipendenti. Database IndexedDB bike4city-bikefit versione 1, archivio riders con chiave id. Ogni profilo contiene data e bikes, una lista di schede con id e data. Il salvataggio confronta la versione letta con quella corrente per evitare aggiornamenti concorrenti sullo stesso profilo.

- Ciclista con nome o codice, altezza, cavallo, busto, braccia, spalle e piede in cm, mobilità indicativa, esperienza, utilizzo e fastidi volontari.
- Bici con marca, modello, tipo, taglia, pedivelle, altezza e arretramento sella, distanza e dislivello sella–manubrio, attacco e larghezza manubrio in mm, inclinazione in gradi e tipo di pedali.
- Le quote sono dichiarate manualmente. Arretramento positivo verso il retro, inclinazione positiva con punta alta, dislivello positivo con manubrio più basso. Campi vuoti indicano dati mancanti.
- Profili d’uso urbana, cicloturismo, trekking, gravel, corsa, MTB ed e-bike.
- Nessun invio esterno. Manifest e icone predispongono la PWA.

## Fase 2

Acquisizione guidata dalla scheda della bici per le tre viste statiche. Photos.tsx usa URL locali temporanei e revoca i riferimenti alla sostituzione, rimozione e uscita. Orientamento da metadati tramite browser e rotazione manuale della sola anteprima. Nessuna modifica allo schema IndexedDB. Nessun caricamento, archivio fotografico o analisi automatica.

## Vincoli delle fasi future

Video su rullo con fasi di pedalata e passaggi in piano senza traffico con scelta dei fotogrammi e controllo prospettico. Elaborazione locale MediaPipe e sovrapposizione correggibile di spalle, gomiti, polsi, anche, ginocchia, caviglie, talloni e avampiedi.

Documentare e testare angoli di anca, caviglia e busto sull’orizzontale, distinguendo gli angoli interni dalla flessione di ginocchio e gomito. Valutare oscillazione apparente del bacino, allineamento apparente delle ginocchia e asimmetrie. Niente millimetri da immagini senza calibrazione attendibile.

Regole verificabili per profilo. Separare misura, qualità, intervallo orientativo, interpretazione, suggerimento e limiti. Ripetere acquisizioni inaffidabili. Evitare diagnosi e attribuzioni automatiche dei fastidi. Modificare una regolazione per volta tra altezza, arretramento e inclinazione sella, manubrio, attacco e appoggio dei piedi, quindi verificare.

Archivio sessioni con data, bici, misure iniziali e finali, angoli, qualità, osservazioni e interventi. Confronto ed esportazione volontaria PDF e JSON. Eventuale sincronizzazione futura solo facoltativa.
