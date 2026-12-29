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

## Fase 3 · Angoli in proiezione laterale

Usare punti dello stesso lato e dello stesso fotogramma, con immagine orientata e orizzonte in piano. In pixel, x cresce verso destra e y verso il basso. Se x e y sono frazioni delle dimensioni dell’immagine, moltiplicarle rispettivamente per larghezza e altezza prima del calcolo. Scale diverse sui due assi falsano gli angoli.

Per A–B–C il vertice è B. Dati u = A − B e v = C − B, l’angolo interno in gradi è atan2(|uₓvᵧ − uᵧvₓ|, uₓvₓ + uᵧvᵧ) × 180/π. La scala di ogni vettore viene ridotta dividendo per la massima componente in valore assoluto. Il risultato è compreso fra 0° e 180°.

| Misura | Riferimenti | Convenzione |
|---|---|---|
| Ginocchio | Anca–ginocchio–caviglia | Interno e flessione = 180° − interno |
| Gomito | Spalla–gomito–polso | Interno e flessione = 180° − interno |
| Anca | Spalla–anca–ginocchio | Angolo interno fra busto e coscia |
| Busto | Anca verso spalla | atan2(Δy assoluto, Δx assoluto) in gradi, da 0° orizzontale a 90° verticale |
| Caviglia | Caviglia verso ginocchio e tallone verso avampiede | Angolo fra le due direzioni, 90° se perpendicolari. Non misura la dorsiflessione clinica |

In estensione rettilinea la flessione è 0°. Un angolo interno di 150° equivale a 30° di flessione. I risultati sono privi di segno e non distinguono l’iperestensione. Lo specchio orizzontale conserva i valori.

Punti mancanti, coordinate non finite o segmenti di lunghezza nulla rendono indisponibili le sole misure coinvolte (null). Zero è una misura valida. I calcoli non valutano affidabilità, prospettiva o movimenti fuori piano. Un segmento molto corto può generare un valore numerico instabile. Nessuna distanza fisica viene stimata.

## Vincoli delle fasi future

Video su rullo con fasi di pedalata e passaggi in piano senza traffico con scelta dei fotogrammi e controllo prospettico. Elaborazione locale MediaPipe e sovrapposizione correggibile di spalle, gomiti, polsi, anche, ginocchia, caviglie, talloni e avampiedi.

Valutare oscillazione apparente del bacino, allineamento apparente delle ginocchia e asimmetrie. Niente millimetri da immagini senza calibrazione attendibile.

Regole verificabili per profilo. Separare misura, qualità, intervallo orientativo, interpretazione, suggerimento e limiti. Ripetere acquisizioni inaffidabili. Evitare diagnosi e attribuzioni automatiche dei fastidi. Modificare una regolazione per volta tra altezza, arretramento e inclinazione sella, manubrio, attacco e appoggio dei piedi, quindi verificare.

Archivio sessioni con data, bici, misure iniziali e finali, angoli, qualità, osservazioni e interventi. Confronto ed esportazione volontaria PDF e JSON. Eventuale sincronizzazione futura solo facoltativa.
