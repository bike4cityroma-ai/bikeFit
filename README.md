# Bike4City BikeFit

**Versione 1.0.0-beta.2** · [Avvio e protocollo di collaudo](COLLAUDO_BETA.md) · [Prove con immagini reali](COLLAUDO_BETA_2.md)

Applicazione gratuita per APS BIKE4CiTY ETS e la ciclofficina sociale InControPedale. Raccoglie misure e permette di esaminare la postura in foto o video. Le valutazioni sono orientative e non sostituiscono un professionista.

## Avvio locale

Con Node 24 e npm, nella radice del progetto eseguire `npm ci` e `npm run dev`. Aprire l’indirizzo locale stampato da Vite. Con `npm run build` si controllano i tipi e si genera dist. Per vedere questa versione usare `npm run preview`.

## Uso

1. Dalla home creare un profilo. Lasciare vuoto il nome per ottenere un identificativo anonimo.
2. Salvare la scheda. Usare il selettore della dashboard per cambiare ciclista.
3. Aggiungere una o più bici. Espandere i dettagli per leggere i valori. Modificare o eliminare singole schede con i rispettivi comandi.
4. Eliminando il profilo si eliminano anche le sue bici. La cancellazione globale riguarda tutti i profili locali. Confermare solo se si accetta la perdita definitiva.

Le schede vengono scritte solo con Salva scheda. Cambiando pagina si perdono le modifiche non salvate. IndexedDB è legato al browser e all’origine, inclusa la porta. Sviluppo e anteprima possono avere archivi diversi. Non ci sono backup o sincronizzazione. La pulizia del browser o la chiusura di una sessione privata possono cancellare i dati. Chi usa lo stesso profilo del browser può leggerli. Evitare note identificative su dispositivi condivisi.

## Test

Dopo la build eseguire `npm test`. Richiede Python 3 con Playwright e Chromium. In un ambiente virtuale eseguire `python -m pip install playwright` e, se manca Chromium di sistema, `python -m playwright install chromium`. Il test usa un server temporaneo su localhost e contesti isolati alle larghezze 360, 768 e 1366 px.

## Struttura

In src, main.tsx coordina la navigazione, Home e Dashboard presentano le pagine, SheetForm genera i campi definiti in model.ts e storage.ts gestisce IndexedDB. In public sono presenti manifest e icone. La build genera il service worker locale. Il progetto non effettua deploy.

Consultare PROJECT_SPEC.md, ROADMAP.md e AGENTS.md prima di estendere il progetto.

## Fase 2 · Foto statiche

Dalla dashboard selezionare il ciclista e premere **Foto statiche** sulla bici desiderata. Seguire la guida per le viste laterale, anteriore e posteriore. **Scatta foto** richiede la fotocamera posteriore sui dispositivi compatibili. Il browser può invece aprire il selettore file. **Scegli foto** permette di importare JPEG, PNG e WebP.

Controllare visivamente ogni anteprima, ruotarla a passi di 90° o ripetere lo scatto. La spunta indica solo la presenza della foto. Non viene verificata la qualità e non vengono calcolati angoli.

Le anteprime e le rotazioni sono temporanee. La navigazione interna chiede conferma prima di rimuoverle. Ricaricamento e chiusura della pagina possono cancellarle senza preavviso. La rimozione non modifica gli originali, che il dispositivo potrebbe conservare in galleria. Le schede IndexedDB restano indipendenti.

Il test browser usa icone sintetiche per entrambi gli ingressi, controlla le tre viste, la rotazione, la sostituzione anche con file illeggibile e la rimozione. Il comportamento della fotocamera fisica dipende dal dispositivo e richiede una prova reale.

## Fase 3 · Geometria 2D

Il modulo TypeScript `src/geometry/angles.ts` lavora su coordinate fornite dal chiamante. La schermata foto rimane una guida all’acquisizione. Per le convenzioni e i limiti vedere la sezione Fase 3 di PROJECT_SPEC.md.

Eseguire `npm run test:geometry` con Node 24 per i soli test matematici, senza browser. Dopo `npm run build`, il comando `npm test` esegue sia la geometria sia le verifiche Chromium.

## Fase 4 · Riconoscimento locale

In **Foto statiche** orientare la foto prima di premere **Rileva punti**. Inquadrare un solo ciclista e mantenere il sostegno della bici fuori dall’inquadratura. Attendere il caricamento del modello. Se il browser non supporta l’esecuzione locale, usare **Inserisci punti a mano**.

1. Verificare il lato anatomico, specialmente nelle immagini specchiate. Nella laterale selezionare il lato vicino alla fotocamera.
2. Scegliere il punto dal menu e toccare la sua posizione sull’immagine. In alternativa portare il fuoco sulla foto e usare le frecce (un pixel, dieci con Maiusc). Un punto assente parte dal centro.
3. Controllare i segmenti. Correggere solo riferimenti chiaramente visibili. Se incerti, ripetere lo scatto. La vista laterale aggiorna gli angoli a ogni modifica.
4. **Azzera punti** consente di ripartire. Rotazione e sostituzione eliminano i punti della singola foto. Foto e punti restano temporanei.

La prima analisi richiede circa 20 MB di risorse locali prima della compressione. Il modello lavora sulla CPU e può bloccare brevemente l’interfaccia. La libreria e il runtime WebAssembly provengono dal pacchetto npm @mediapipe/tasks-vision 1.5.0 (Apache 2.0, testo in public/mediapipe-license.txt). Vite prepara i file nella build. Il [modello ufficiale Pose Landmarker Lite float16 v1](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task) è incluso in public/pose.task, SHA-256 59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a.

Mantenere la Content Security Policy in index.html. La libreria può tentare di inviare telemetria a Google. Il browser blocca le connessioni esterne e può segnalarlo in console. Nessuna foto è inviata per ottenere il risultato. Il test di rete controlla le richieste effettive. TypeScript mantiene strict sui sorgenti e usa skipLibCheck per la sovrapposizione delle dichiarazioni WebGPU di DOM e MediaPipe.

Dopo la build, npm test include le prove geometriche, la mappatura dei punti e Chromium con un’icona senza soggetto e il disegno della homepage. Queste prove non validano la precisione biomeccanica.

## Fase 5 · Valutazione statica

In Foto statiche, dopo aver posizionato i punti, scorrere fino ad Analisi statica. Se l’app chiede un nuovo scatto, controllare che anca, ginocchio e caviglia siano visibili e ben distanziati. Se la posa resta fuori dai limiti del metodo, chiedere una verifica professionale.

- **Laterale**. Selezionare il lato vicino e verificare la pedivella verticale in basso. Confermare le condizioni solo se sono rispettate. Il confronto riguarda la flessione del ginocchio. Annotare il risultato prima di sostituire la foto. Per uno scostamento, ripetere da zero e confermare la ripetibilità solo se anche la seconda misura è fuori intervallo nella stessa direzione. La verifica è dichiarata da chi usa l’app.
- **Anteriore e posteriore**. Confermare la posizione centrata e le pedivelle orizzontali. Confrontare gli scostamenti apparenti in gradi evitando di dedurre un problema anatomico.
- **Comfort**. Il profilo proposto proviene dalla bici o, se assente, dall’utilizzo del ciclista. Cambiarlo nel pannello non modifica la scheda. Le indicazioni riguardano il controllo da privilegiare. Cambiare un solo parametro per volta e ricontrollare.

Le regole sono in `src/assessment/rules.ts`, l’interfaccia in `src/assessment/Assessment.tsx` e i casi di prova in `test/assessment.test.ts`. Dettagli e limiti in PROJECT_SPEC.md. Per la sola suite unitaria usare `node --test --test-isolation=none test/*.test.ts` con Node 24.

## Fase 6 · Pedalata su rullo

1. Nella dashboard scegliere **Video su rullo** sulla scheda della bici. Usare un video laterale stabile a velocità reale, preferibilmente almeno 30 fps. Inquadrare una sola persona e almeno quattro pedalate regolari. Sono selezionabili MP4 e WebM con codec supportati dal browser.
2. Riprodurre il filmato e mettere in pausa nei punti desiderati. **Inizio qui** e **Fine qui** delimitano un intervallo di 2–8 secondi. Il tratto iniziale predefinito dura al massimo cinque secondi.
3. Scegliere il lato vicino, verificare la ripresa e premere **Analizza tratto**. Il browser elabora 15 campioni al secondo. È possibile interrompere la procedura.
4. Usare i pulsanti del giro per verificare gli estremi stimati. Selezionare la misura nel grafico e toccare la curva o spostare il cursore. Il grafico include anche campioni fuori ciclo. Le statistiche usano solo giri completi.
5. Controllare l’immagine di ogni campione con lo scheletro. Si possono correggere i punti come nelle foto, escludere un campione e reincluderlo. Il lettore mostra il filmato originale, mentre l’editor mostra il campione scelto. Una nuova analisi o un cambio di intervallo rimuove le correzioni.
6. Rimuovere il video o uscire per liberare i dati temporanei. Filmato, immagini e risultati non vengono archiviati in IndexedDB.

Il calcolo avviene sulla CPU. Tempi e memoria dipendono dal dispositivo e dal codec. Non usare filmati al rallentatore o riprese di passaggi su strada in questa modalità. La stima è orientativa e non misura direttamente la posizione della pedivella.

I test browser richiedono anche FFmpeg nel PATH con codifica libvpx per creare il filmato sintetico. FFmpeg non è richiesto per usare l’app. Dopo la build eseguire npm test.

## Fase 7 · Passaggio senza rullo

1. Scegliere **Video senza rullo** sulla scheda della bici. Registrare a velocità reale, in un’area pianeggiante chiusa al traffico. Fissare il telefono all’altezza dell’anca fuori dal percorso. Tenere l’asse della camera orizzontale e perpendicolare alla traiettoria. Non filmare mentre si guida.
2. Inquadrare un solo ciclista di lato, dalla testa alle ruote, con luce uniforme. Farlo passare a velocità regolare da una parte all’altra del centro. Evitare rotazioni della camera, grandangolo, zoom e passaggi troppo ravvicinati.
3. Importare un MP4 o WebM supportato e selezionare un tratto di 0,5–8 secondi che comprenda un unico passaggio. Scegliere il lato anatomico vicino, confermare le condizioni e premere **Analizza tratto**.
4. Controllare il campione proposto e quelli adiacenti. Se necessario correggere i punti chiaramente distinguibili o escludere le immagini sfocate. I controlli si aggiornano a ogni modifica. Il pannello della flessione consente di tornare ai campioni utilizzabili.
5. Se l’attendibilità è insufficiente, registrare un nuovo passaggio. Per verificare la ripetibilità mantenere lato, velocità e inquadratura simili. Annotare i risultati prima di sostituire il filmato.

La lettura riguarda solo la parte centrale del passaggio e può coprire una frazione di giro. Non usare il valore più basso osservato come misura statica al punto morto inferiore. Le immagini restano temporanee. La suite comprende un video sintetico con l’illustrazione della home in movimento e prove su coordinate simulate.

## Fase 8 · Archivio e report

Ogni bici ha un proprio **Archivio sessioni** nella dashboard. I profili già presenti non richiedono conversioni. Le sessioni restano nel browser fino alla cancellazione dei dati, della bici o del profilo.

### Dall’analisi al confronto

1. Nelle foto confermare la posa dopo aver controllato i punti. Nei video selezionare un campione utilizzabile oppure, per il rullo, gli estremi disponibili dei giri completi.
2. In **Destinazione** lasciare **Nuova sessione · prima** e premere **Salva rilievo**. Si registrano data locale, identificazione della bici, quote correnti, origine, qualità e valori numerici. Non si conservano foto, filmati o coordinate.
3. Annotare l’intervento, aggiornare le quote nella scheda della bici e ripetere l’acquisizione con modalità, lato e fase equivalenti. Selezionare **Dopo** per la sessione desiderata. La conferma sostituisce l’intero rilievo finale, comprese le quote. Il primo rilievo resta invariato.
4. In **Archivio sessioni** scegliere la data e il codice. Con **Modifica sessione** completare osservazioni, qualità e modifiche effettuate. I valori angolari acquisiti sono in sola lettura. La correzione delle quote storiche non cambia la scheda della bici.
5. Con **Nuova sessione** si può invece registrare un confronto a mano. Inserire solo le misure note e specificare nelle note lato, posa e metodo. Ogni sessione contiene una coppia di rilievi. Per altre viste creare sessioni distinte.

### Esportazione e privacy

**Scarica PDF** e **Scarica JSON** esportano volontariamente la sola sessione selezionata. Il PDF è generato con pdfmake e caratteri locali caricati su richiesta. Il JSON versione 1 contiene valori originali e righe di confronto. Non è un backup dell’intero archivio. Nome e scheda del ciclista sono esclusi. Controllare nomi delle bici, qualità e note libere prima di condividere. Eliminare una sessione non rimuove i file già scaricati.

Per i test browser è necessario anche pdftotext (Poppler). I test usano un profilo temporaneo e dati sintetici per verificare persistenza, confronto ed esportazioni.

## Fase 9 · Installazione e uso senza rete

Per provare la PWA sul PC usare Node 24, eseguire `npm ci`, `npm run build` e `npm run preview`. Aprire il localhost indicato da Vite, mantenendo lo stesso indirizzo e la stessa porta nelle prove successive. Per una build già pronta basta servire il contenuto di dist alla radice di un sito HTTPS dedicato o su localhost. Non aprire index.html come file. Il server di sviluppo di Vite non registra il service worker.

1. Al primo avvio mantenere la connessione fino alla comparsa di **Pronta offline**. Occorrono circa 22 MB di spazio per le risorse e spazio aggiuntivo durante gli aggiornamenti. Usare un profilo normale, fuori dalla navigazione privata.
2. Su Android e PC premere **Installa BikeFit** se disponibile, oppure usare il comando di installazione del browser. Su iPhone e iPad usare Safari, Condividi e Aggiungi alla schermata Home. Aprire anche l’app installata con la rete attiva la prima volta. Su un altro dispositivo localhost indica il dispositivo stesso. Per usare la PWA sul telefono da un server remoto serve HTTPS.
3. Chiudere e riaprire l’app senza rete. Provare una scheda, l’analisi di un file locale e il download del report. Foto e filmati devono essere disponibili sul dispositivo. I file presenti solo nel cloud non sono accessibili senza connessione.
4. Prima di scegliere **Aggiorna BikeFit** salvare le sessioni e chiudere eventuali altre finestre dell’app. Si può rinviare la conferma o chiudere tutte le finestre per consentire l’attivazione automatica della versione pronta. In caso di download incompleto verificare lo spazio e la connessione e riprovare.

La cache contiene solo file applicativi. I profili in IndexedDB possono essere separati tra browser e app installata. Il browser può liberare lo spazio locale. Tenere una copia dei report importanti prima di pulire i dati del sito o disinstallare. Nessuna procedura di sincronizzazione o ripristino automatico.

### Verifiche

La suite `npm test` include `npm run test:pwa`. Dopo la build, la prova PWA usa Chromium in un profilo temporaneo, verifica il manifest, la navigazione da tastiera, controlli automatici axe-core sulle schermate iniziali, cache a server fermo e aggiornamenti. Per il test completo installare anche FFmpeg e pdftotext. I controlli automatici non certificano la conformità WCAG.

Per il collaudo fisico verificare su Android e PC l’installazione, l’avvio dall’icona in modalità aereo, il caricamento di media locali, i download, il ritorno online e gli aggiornamenti. Controllare anche ingrandimento, lettore di schermo e uso con tastiera e touch.

## Fase 10 · Beta per il collaudo

Usare Node 24, `npm ci`, `npm run build` e `npm test`. La build controlla i file del pacchetto, il modello locale e le impronte del service worker. Si può ripetere il controllo sulla PWA estratta con `node scripts/check-build.mjs percorso-cartella` dalla radice dei sorgenti. La suite dedicata `npm run test:beta` richiede la build aggiornata e verifica avvio con errore di archivio, controlli manuali, accessibilità e conflitti tra finestre.

Le verifiche tecniche sono distinte dalla valutazione sul campo. Consultare COLLAUDO_BETA.md prima di usare la beta con persone reali.

## Fase 11 · Collaudo riservato

[Accesso alla beta, limiti e verifica sul dispositivo](PUBBLICAZIONE_BETA.md).
