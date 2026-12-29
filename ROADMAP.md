# Roadmap proposta

Ogni fase richiede autorizzazione esplicita. Le funzionalità future in dashboard sono solo informative.

1. Base locale. Home, dashboard, profili, biciclette multiple, IndexedDB, manifest e icone. Verificare persistenza, isolamento, cancellazione e layout.
2. Acquisizione statica guidata implementata. Anteprima, rotazione e rimozione locale delle tre viste. Da provare la fotocamera su dispositivi fisici.
3. Geometria 2D implementata e testata su coordinate sintetiche. Convenzioni in PROJECT_SPEC.md. Integrazione con i punti delle foto nelle fasi successive.
4. MediaPipe locale implementato con segmenti, correzione manuale e filtro di visibilità. Angoli sulla vista laterale. Da validare su ciclisti reali.
5. Analisi statica implementata con confronto laterale, scostamenti apparenti, filtri di qualità e controlli di comfort per profilo. Validazione su ciclisti reali ancora da svolgere.
6. Video laterale su rullo implementato con intervalli, fasi stimate, estremi e correzione per campione. Da validare su filmati reali.
7. Passaggio laterale senza rullo implementato con selezione centrale, controlli di prospettiva e revisione manuale. Validazione su filmati reali ancora da svolgere.
8. Archivio locale per bici, confronto prima e dopo, download PDF e JSON implementati.
9. PWA installabile, cache delle risorse e aggiornamenti implementati. Prove Chromium e controlli automatici di accessibilità. Resta il collaudo su dispositivi fisici.
10. Beta 1.0.0-beta.1. Revisione tecnica e collaudo sintetico. Prima di una pubblicazione generale completare le prove supervisionate descritte in COLLAUDO_BETA.md.
11. Beta 1 pubblicata su Sites con accesso riservato. Consultare PUBBLICAZIONE_BETA.md per stato e prove sul campo.
12. Beta 2. Guida alla scelta della ripresa, correzioni fini su schermo tattile, selezione del lato iniziale, PDF e collaudo offline con esempi reali. Vedi COLLAUDO_BETA_2.md.

Hosting e sincronizzazione sono decisioni separate. Nessun deploy automatico.
