# Bike4City BikeFit · Beta riservata

[Apri la beta su Sites](https://bike4city-bikefit.livio-lanni.chatgpt.site)

Beta 2 · tag v1.0.0-beta.2 · build 61d9552586d156520eb4. Aggiornamento sullo stesso indirizzo riservato. Nessuna migrazione di IndexedDB.

## Storico della prima pubblicazione

Versione 1.0.0-beta.1, sorgenti locali al tag v1.0.0-beta.1, commit c565d61. Build 1e34161b521a5671f528. Il sito dedicato ospita solo la build statica. Firebase non è stato modificato. La pubblicazione Sites è distinta dal repository GitHub.

## Accesso e prova

Il QR apre l’indirizzo HTTPS e non concede permessi. Usare l’account autorizzato nel browser del dispositivo. Per il primo accesso serve la connessione. Prima di inserire qualsiasi dato personale provare un profilo anonimo e verificare la disponibilità offline.

1. Verificare che il piè di pagina riporti 1.0.0-beta.1. Attendere “Pronta offline”.
2. Se disponibile, installare dal menu del browser e avviare dall’icona con la connessione attiva.
3. Provare la riapertura senza rete. Se il sito richiede una nuova autenticazione o non appare la conferma offline, tornare online e annotare browser e dispositivo.
4. Eseguire il protocollo COLLAUDO_BETA.md con dati sintetici. Al termine rimuovere i profili e i download di prova.

Il collaudo su dispositivo fisico e la verifica delle prestazioni biomeccaniche in ciclofficina rimangono da eseguire. La cache locale e IndexedDB appartengono all’origine del sito e al profilo del browser. Revocare l’accesso al sito non elimina automaticamente le copie offline già presenti sui dispositivi.

## Verifiche di rilascio

- Confermati stato attivo e URL dal servizio di hosting. Accesso riservato.
- Build ricostruita, 38 test unitari superati, 18 risorse e service worker controllati. Copia di distribuzione identica alla build verificata in Fase 10.
- Anteprima gestita non avviata per errore EPERM sulla porta 4173. L’installazione PWA sulla specifica origine ospitata non è stata verificata in un browser autenticato.
- Il trasferimento su [GitHub](https://github.com/bike4cityroma-ai/bikeFit) è riuscito dopo l’autorizzazione del connettore. La visibilità pubblica dei sorgenti è indipendente dall’accesso riservato al sito.

## Ripristino da GitHub

Con Git e Node 24, da una cartella senza un progetto chiamato bikeFit, eseguire

```sh
git clone https://github.com/bike4cityroma-ai/bikeFit.git
cd bikeFit
git fsck --full
git switch --detach v1.0.0-beta.1
npm ci
npm run build
```

Per riprendere il lavoro sulla versione corrente usare `git switch main`. La build è in `dist`. Il ripristino dei sorgenti non recupera i dati personali presenti nei browser.

La verifica su un nuovo clone di `main` al commit `fcb9cbc` ha confermato 59 file identici all’originale, gli 11 commit delle fasi di sviluppo e il tag della beta. Con Node 24 la build corrispondeva byte per byte alla copia locale, incluse le 18 risorse e il service worker.
