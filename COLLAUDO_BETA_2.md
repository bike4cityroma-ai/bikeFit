# Beta 2 · verifica funzionale

Prove in Chromium offline dopo la preparazione della cache, senza importare immagini o filmati nel repository. Esempi pubblici da [datarootsio/bikefitting](https://github.com/datarootsio/bikefitting), separati dai test automatici sintetici.

- Foto laterale `frontend/images/setup_picture.jpg`. Sul lato sinistro 8 punti utilizzabili su 8 senza intervento manuale. Ginocchio interno 92,2°, flessione 87,8°. Somma 180° come previsto. La posizione del pedale non autorizza a usare l’intervallo di massima estensione.
- Video su rullo `backend/src/test/test_video.mp4`, primi 5 secondi, 15 campioni al secondo, lato sinistro. Nel quadro originale con più persone, 0 campioni utilizzabili su 75 e richiesta di nuova ripresa.
- Seconda prova dello stesso tratto con ritaglio di 240 × 254 pixel da x=88, y=0, ricodificato in WebM per isolare il ciclista. Non si può attribuire la differenza al solo ritaglio.
- Sul ritaglio, 75 campioni utilizzabili su 75. Prima della correzione le piccole inversioni della traiettoria interrompevano la ricerca (0 giri). Dopo la correzione, 4 giri completi coerenti con il controllo visivo dei fotogrammi. Flessione del ginocchio 26,1–107,2° sui 56 campioni dei giri completi. Valori descrittivi specifici del filmato, senza validazione di accuratezza.

Le verifiche riguardano il comportamento dell’app. Mancano misure indipendenti di riferimento, riprese su strada chiusa e prove supervisionate su dispositivi fisici. Prima di suggerire cambiamenti verificare lato, punti, fase e prospettiva. Seguire [il protocollo di prova](COLLAUDO_BETA.md).
