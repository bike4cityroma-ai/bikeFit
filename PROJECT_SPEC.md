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

## Fase 4 · Punti e qualità del riconoscimento

Il modulo src/pose separa rilevamento, mappatura e interfaccia SVG. Esegue MediaPipe in modalità IMAGE su canvas orientato con lato massimo di 1600 pixel. Richiede esattamente una posa fra un massimo di due. Le coordinate normalizzate tornano in pixel sulla foto orientata a risoluzione originale.

Indici sinistra/destra anatomica per spalla 11/12, gomito 13/14, polso 15/16, anca 23/24, ginocchio 25/26, caviglia 27/28, tallone 29/30, avampiede 31/32. Il selettore privilegia inizialmente il lato con più punti utilizzabili. Verificare sempre questa scelta.

Punti fuori foto o assenti sono esclusi. La soglia di visibilità 0,65 in points.ts è una scelta tecnica provvisoria, priva di validazione clinica. Un valore inferiore esclude il punto dai calcoli. La correzione manuale lo rende utilizzabile con provenienza distinta. La visibilità non garantisce posizione corretta. Luce, sfocatura, prospettiva e lato anatomico richiedono verifica umana. Nella Fase 4 le viste frontale e posteriore mostrano solo i punti e i segmenti. L’integrazione non modifica IndexedDB.

## Fase 5 · Regole di valutazione statica

### Verifica della misura

La valutazione usa i tre punti della gamba vicina nella laterale ed entrambe le gambe nelle altre viste. Applica la soglia di visibilità della Fase 4, conta i punti manuali e richiede anca sopra il ginocchio e ginocchio sopra la caviglia. Ciascun segmento deve misurare almeno il maggiore fra 12 pixel e il 4% del lato lungo della foto. Nella laterale sospende inoltre il confronto fuori da 10–50° di flessione. Questi limiti sono filtri tecnici provvisori per segmenti corti e pose estreme, privi di validazione clinica. Un rifiuto non prova che la foto sia errata. Se la misura si ripete fuori dai limiti, serve valutazione professionale.

In caso di rifiuto rimangono leggibili i dati geometrici grezzi. Il pannello chiede una nuova acquisizione senza fornire regolazioni. Negli altri casi si attende conferma umana di nitidezza, prospettiva, punti e posizione dei pedali. Cambiando lato o punti si azzerano le conferme. Nessuna stima automatica dell’errore.

### Confronto laterale

Per adulti in assetto convenzionale, con pedivella verticale in basso e piede abituale, il metodo statico Holmes propone 25–35° di flessione, equivalenti a 145–155° interni. Riferimento storico: Holmes JC, Pruitt AL, Whalen NJ. *Lower extremity overuse in bicycling*. Clinics in Sports Medicine, 1994, 13(1), 187–205. Per i limiti dei metodi di altezza sella vedere Bini RR, Hume PA, Croft JL. *Effects of bicycle saddle height on knee injury risk and cycling performance*. Sports Medicine, 2011, 41, 463–476.

Il confronto usa il valore visualizzato arrotondato al decimo, estremi inclusi. Entro la fascia non viene suggerita una variazione. Sotto 25° si può valutare di abbassare poco la sella, sopra 35° di alzarla poco. La direzione compare solo dopo conferma manuale di uno scostamento ripetuto. L’app non archivia né confronta due foto in automatico. Questa fascia storica non è un obiettivo universale o una prescrizione. In particolare non è validata qui su punti MediaPipe, su ciclisti reali o per ogni profilo. Nessuna inferenza dai fastidi o stima in millimetri.

I sette profili modificano i controlli funzionali della presa, della seduta o degli appoggi. Sono indicazioni qualitative di progetto. Non si alterano le soglie articolari per disciplina. Busto, gomito, anca e caviglia restano descrittivi.

### Viste anteriore e posteriore

Scostamento apparente = 180° meno angolo interno proiettato anca–ginocchio–caviglia. Differenza fra lati = valore assoluto della differenza degli scostamenti. Il calcolo è senza segno. Lo zero geometrico non è un traguardo. Le proiezioni dipendono da prospettiva e fase dei pedali. Non indicano varismo, valgismo o asimmetria strutturale e non producono regolazioni. L’oscillazione richiede più fotogrammi.

## Fase 6 · Video laterale su rullo

- src/video/sample.ts decodifica istanti equidistanti tramite seek del browser a 15 Hz. MediaPipe VIDEO lavora su canvas con lato lungo fino a 800 pixel. Gli istanti richiesti possono differire dai timestamp dei fotogrammi effettivamente decodificati. Le anteprime JPEG sono temporanee. Zero o più persone rilevate lasciano il campione senza punti automatici.
- src/video/cycles.ts usa le convenzioni della Fase 3. La quota relativa è (y caviglia − y anca) / altezza del fotogramma. Il minimo locale indica il punto alto e il massimo intermedio il punto basso. La discesa precede il punto basso, la risalita lo segue. I nomi indicano il movimento apparente del piede, senza stima delle forze o della fase di spinta.
- Sono richiesti punti di anca, ginocchio e caviglia utilizzabili secondo la Fase 4, caviglia sotto l’anca e segmenti lunghi almeno il 5% dell’altezza. Campioni esclusi o non validi interrompono la ricerca del giro. Un giro tra due minimi richiede 8–30 intervalli, almeno tre per semigiro, un’escursione di almeno l’8% dell’altezza rispetto a entrambi i minimi e una differenza fra minimi entro l’8%.
- Per pubblicare nel pannello gli estremi servono almeno due giri e l’80% di campioni validi nel tratto. Ogni angolo richiede inoltre copertura di almeno l’80% sui campioni dei giri completi. I punti di confine condivisi sono contati una sola volta. I valori sono minimi e massimi osservati nei campioni, senza interpolazione. Per gli altri angoli resta necessario verificare individualmente la visibilità dei relativi punti.
- src/video/Trainer.tsx e Trend.tsx gestiscono lettore, selezione, andamento e revisione. Le correzioni del campione sono locali e non si propagano. Il pannello statico e le sue soglie sono disabilitati. In caso di qualità insufficiente viene chiesta una nuova acquisizione.
- Parametri tecnici provvisori verificati con serie sintetiche, senza validazione su pedalate reali. Rumore, movimento del bacino, occlusioni, prospettiva e cadenze fuori finestra possono produrre falsi giri o impedirne il riconoscimento. La finestra temporale equivale a circa 30–112,5 giri/minuto. Nessuna deduzione diagnostica.

## Fase 7 · Passaggi laterali senza rullo

Il lettore e il campionamento locale a 15 Hz sono condivisi con la Fase 6. Per ciascun tratto di 0,5–8 secondi src/video/pass.ts applica regole dedicate al passaggio. PassReview.tsx consente la selezione, correzione ed esclusione. Una nuova analisi sostituisce le modifiche.

- Lato vicino confermato dall’utente. Spalla, anca, ginocchio e caviglia devono passare il filtro di visibilità o essere corretti manualmente. Ciascuno deve distare almeno il 3% dai bordi sui rispettivi assi. Anca fra il 30% e il 70% della larghezza, sotto la spalla e sopra la caviglia. Distanza proiettata spalla–anca almeno 12% dell’altezza, coscia e gamba ciascuna almeno 5%.
- Servono tre campioni centrali utilizzabili, copertura almeno 80% fra primo e ultimo e al massimo un campione mancante consecutivo. L’anca deve attraversare il centro in uno dei due versi con spostamento netto di almeno il 10% della larghezza. Un ritorno oltre il 2% tra campioni utilizzabili invalida il passaggio.
- Si controlla la variazione della scala apparente del busto (lunghezza massima divisa per minima, meno uno) entro 15% e l’escursione verticale dell’anca entro 8% dell’altezza. Il campione proposto minimizza la distanza orizzontale dell’anca dal centro. È possibile rivedere anche campioni esclusi. Le correzioni generano una nuova verifica.
- Se un controllo globale fallisce, la lettura degli angoli è sospesa e si richiede una nuova ripresa. Per passaggi idonei si leggono le misure 2D dei singoli campioni validi e l’andamento della flessione del ginocchio. Nessuna deduzione di giri completi o regolazione da soglie statiche.

I filtri sono euristiche di progetto non validate su strada. Non ricostruiscono la geometria della camera e non correggono la prospettiva. Postura, occlusioni, movimento della camera e distorsione ottica possono alterare i risultati. La verifica umana rimane necessaria. Non si stimano distanze fisiche.

## Fase 8 · Sessioni locali e report

In IndexedDB ogni bici può contenere un array sessions. Se assente, equivale a un archivio vuoto. La struttura del database rimane alla versione 1. Le scritture usano la transazione con controllo della versione del profilo. La cancellazione della bici o del profilo elimina le sessioni associate.

Una sessione conserva codice, data locale, denominazione storica della bici, due rilievi, osservazioni e modifiche effettuate. Ogni rilievo contiene quote tecniche con le unità della scheda bici, angoli in gradi, origine e qualità. Nessun contenuto multimediale. Il salvataggio avviene solo su comando esplicito. La data è quella della sessione e può essere modificata.

- Foto laterale con sette valori geometrici disponibili dopo conferma. Viste anteriore e posteriore con scostamenti proiettati e differenza assoluta.
- Video su rullo con singolo campione utilizzabile e stato di copertura oppure estremi dei giri completi. Video senza rullo con singolo campione che supera i controlli del passaggio.
- Una seconda acquisizione può essere associata solo alla stessa origine, vista e lato ove applicabile. La fase e le condizioni di ripresa richiedono verifica umana. Un confronto manuale richiede convenzioni coerenti dichiarate da chi compila.
- Il confronto usa le stesse chiavi per le due serie. Differenza = dopo meno prima arrotondata al centesimo. Le misure assenti non sono zeri. Nessuna valutazione automatica del miglioramento.

Il modulo src/archive separa struttura e confronto, acquisizione, interfaccia e PDF. Il JSON versione 1 omette l’identificativo completo e include un riferimento breve. Entrambi i formati escludono dati del profilo, immagini, video e punti. I testi di sessione possono contenere dati personali volontari.

## Vincoli delle fasi future

Valutare nel tempo oscillazione apparente del bacino, allineamento delle ginocchia e asimmetrie. Niente millimetri da immagini senza calibrazione attendibile.

Regole verificabili per profilo. Separare misura, qualità, intervallo orientativo, interpretazione, suggerimento e limiti. Ripetere acquisizioni inaffidabili. Evitare diagnosi e attribuzioni automatiche dei fastidi. Modificare una regolazione per volta tra altezza, arretramento e inclinazione sella, manubrio, attacco e appoggio dei piedi, quindi verificare.

Eventuale sincronizzazione futura solo facoltativa.

## Fase 9 · PWA

La build di produzione viene servita alla radice di un’origine dedicata. Il manifest dichiara identità, ambito, modalità standalone, lingua e icone da 192 e 512 px. Il pulsante di installazione è mostrato quando il browser rende disponibile il prompt. Le istruzioni alternative restano disponibili nei browser senza prompt.

Dopo Vite, scripts/offline.mjs genera dist/sw.js dalla lista dei file prodotti e dal modello scripts/worker.js. Il digest SHA-256 di ciascuna risorsa è usato per verificarne l’integrità. Una modifica alle risorse o al worker cambia la versione della cache. L’installazione richiede il completamento di tutta la lista, inclusi modello, runtime WebAssembly, font e moduli caricati su richiesta. Un aggiornamento non integro lascia attiva la versione precedente.

Il worker gestisce soltanto richieste GET locali per i percorsi della build, con / associato a /index.html. Non intercetta le richieste Range o gli URL blob dei media. Il pulsante di aggiornamento richiede conferma e segnala finestre concorrenti. All’attivazione vengono rimosse solo le vecchie cache con prefisso bike4city-bikefit-. IndexedDB non viene modificato dall’aggiornamento. Il browser può eliminare dati locali in condizioni di spazio insufficiente.

Il widget src/pwa/Offline.tsx distingue la disponibilità della rete segnalata dal browser dalla preparazione della cache. Il pacchetto da servire è l’intera cartella dist. La build deve restare coerente durante la distribuzione e il server deve consentire la rivalidazione del worker. Nessuna pubblicazione è prevista nella fase.

## Fase 10 · Prima beta

La versione è indicata nella home e nel piè di pagina. Nessuna modifica al formato IndexedDB. In caso di apertura fallita l’utente può riprovare senza cancellare i dati. Un conflitto fra schede non sovrascrive i valori presenti nel database.

Se nel modulo manuale sono presenti sia l’angolo interno sia la flessione del ginocchio o del gomito, la somma deve essere 180° con tolleranza 0,1° per arrotondamento. Si può inserire una sola lettura. Il busto è compreso fra 0° e 90°. Un indice di visibilità non finito o esterno a [0,1] viene trattato come zero. Questi controlli sono matematici e non stabiliscono l’attendibilità anatomica.

Il controllo di build verifica elenco delle risorse statiche, integrità del modello Lite, corrispondenza delle impronte della cache e presenza della politica locale di connessione. I pacchetti non includono i profili o i file multimediali usati nei test.

## Beta 2

Per le foto la scelta iniziale del lato privilegia la presenza di anca, ginocchio e caviglia utilizzabili, poi il numero di punti utilizzabili e infine la somma delle loro visibilità. A parità prevale il lato sinistro. Il lato vicino alla fotocamera deve sempre essere controllato dall’utente. Il video mantiene la scelta manuale. Un tocco sui comandi di precisione sposta il punto di un pixel dell’immagine di lavoro senza conversione in millimetri.

Nel video su rullo si ignorano le inversioni locali che non raggiungono l’escursione minima dell’8% dell’altezza dell’immagine. Durante la ricerca di un giro più breve di 31 campioni si conserva il punto alto più pronunciato prima della discesa effettiva. Restano i vincoli di durata, continuità, visibilità e copertura. Un campione escluso interrompe sempre la ricerca.
