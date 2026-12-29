# Bike4City BikeFit

Applicazione gratuita per APS BIKE4CiTY ETS e la ciclofficina sociale InControPedale. La Fase 1 raccoglie dati dichiarati dal ciclista. Non esegue valutazioni mediche o biomeccaniche.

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

In src, main.tsx coordina la navigazione, Home e Dashboard presentano le pagine, SheetForm genera i campi definiti in model.ts e storage.ts gestisce IndexedDB. In public sono presenti manifest e icone. Non sono inclusi service worker, supporto offline garantito o procedure di deploy.

Consultare PROJECT_SPEC.md, ROADMAP.md e AGENTS.md prima di estendere il progetto.

## Fase 2 · Foto statiche

Dalla dashboard selezionare il ciclista e premere **Foto statiche** sulla bici desiderata. Seguire la guida per le viste laterale, anteriore e posteriore. **Scatta foto** richiede la fotocamera posteriore sui dispositivi compatibili. Il browser può invece aprire il selettore file. **Scegli foto** permette di importare JPEG, PNG e WebP.

Controllare visivamente ogni anteprima, ruotarla a passi di 90° o ripetere lo scatto. La spunta indica solo la presenza della foto. Non viene verificata la qualità e non vengono calcolati angoli.

Le anteprime e le rotazioni sono temporanee. La navigazione interna chiede conferma prima di rimuoverle. Ricaricamento e chiusura della pagina possono cancellarle senza preavviso. La rimozione non modifica gli originali, che il dispositivo potrebbe conservare in galleria. Le schede IndexedDB restano indipendenti.

Il test browser usa icone sintetiche per entrambi gli ingressi, controlla le tre viste, la rotazione, la sostituzione anche con file illeggibile e la rimozione. Il comportamento della fotocamera fisica dipende dal dispositivo e richiede una prova reale.

## Fase 3 · Geometria 2D

Il modulo TypeScript `src/geometry/angles.ts` lavora su coordinate fornite dal chiamante. La schermata foto rimane una guida all’acquisizione. Per le convenzioni e i limiti vedere la sezione Fase 3 di PROJECT_SPEC.md.

Eseguire `npm run test:geometry` con Node 24 per i soli test matematici, senza browser. Dopo `npm run build`, il comando `npm test` esegue sia la geometria sia le verifiche Chromium.
