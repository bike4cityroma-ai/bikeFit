"""Verifica la build locale con Chromium in un contesto temporaneo."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright, expect

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory='dist'))
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    for width in [360, 768, 1366]:
        page = browser.new_page(viewport=dict(width=width, height=800))
        page.set_default_timeout(12000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('request', lambda r: None if r.url.startswith((url+'/', 'blob:'+url+'/')) else errors.append(r.url))
        page.on('dialog', lambda d: d.accept())
        page.goto(url)
        expect(page.get_by_text('Pronta offline', exact=True)).to_be_visible(timeout=30000)
        page.wait_for_function('!!navigator.serviceWorker.controller')
        server.shutdown()
        page.context.set_offline(True)
        assert page.reload().from_service_worker
        if width == 1366:
            picture = page.locator(".hero>svg").screenshot()

        def fits():
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

        def click(text):
            btn = page.get_by_role('button', name=text, exact=True).first
            expect(btn).to_be_visible()
            fits()
            btn.click()

        def field(name):
            return page.locator(f'[name="{name}"]')

        click('Crea profilo')
        field('height').fill('-1')
        click('Salva scheda')
        assert field('height').evaluate('el => !el.validity.valid')
        field('height').fill('170')
        click('Salva scheda')
        for bike in ['City', 'Viaggio']:
            click('Aggiungi bici')
            field('model').fill(bike)
            field('tilt').fill('-1.5')
            click('Salva scheda')
            expect(page.get_by_role('heading', name=bike, exact=True)).to_be_visible()
        click('Modifica bici')
        expect(field('tilt')).to_have_value('-1.5')
        field('model').fill('Urbana 2')
        click('Salva scheda')
        click('Nuovo ciclista')
        field('name').fill('Test')
        click('Salva scheda')
        expect(page.get_by_text('Biciclette (0)')).to_be_visible()
        page.reload()
        click('Apri dashboard')
        select = page.locator('select')
        expect(select.locator('option')).to_have_count(2)
        select.select_option(value=select.locator('option', has_text='Anonimo').get_attribute('value'))
        expect(page.get_by_role('heading', name='Urbana 2')).to_be_visible()
        expect(page.get_by_role('heading', name='Viaggio')).to_be_visible()
        click('Foto statiche')
        photo = page.locator('.preview img')
        camera = page.locator('[capture="environment"]')
        gallery = page.locator('input[type=file]:not([capture])')
        for source in [camera, gallery, gallery]:
            source.set_input_files('public/icon-192.png')
            expect(photo).to_be_visible()
            if source == camera:
                if width == 1366:
                    gallery.set_input_files(dict(name="ciclista.png", mimeType="image/png", buffer=picture))
                    click("Rileva punti")
                    expect(page.locator(".editor dd").first).to_contain_text("°", timeout=30000)
                    click("Azzera punti")
                if width == 360:
                    click('Rileva punti')
                    expect(page.get_by_role('alert')).to_contain_text('Nessun ciclista', timeout=30000)
                click('Inserisci punti a mano')
                overlay = page.locator('.skeleton')
                for i, position in [(3,(40,40)), (4,(100,40)), (5,(100,100))]:
                    page.get_by_label('Punto articolare').select_option(str(i))
                    overlay.click(position=dict(x=position[0], y=position[1]))
                expect(overlay.locator('line')).to_have_count(2)
                expect(page.locator('.editor dd').first).to_have_text('90°')
                click('Sposta verso destra')
                expect(page.locator('.editor dd').first).not_to_have_text('90°')
                click('Sposta verso sinistra')
                expect(page.locator('.editor dd').first).to_have_text('90°')
                overlay.press('Shift+ArrowRight')
                expect(page.locator('.editor dd').first).not_to_have_text('90°')
                panel = page.locator('.assessment')
                expect(panel).to_contain_text('Qualità insufficiente')
                size = overlay.bounding_box()
                for i,x,y in [(3,.40,.15),(4,.52,.50),(5,.40,.85)]:
                    page.get_by_label('Punto articolare').select_option(str(i))
                    overlay.click(position=dict(x=size['width']*x,y=size['height']*y))
                panel.get_by_role('checkbox').first.click()
                expect(panel).to_contain_text('25–35°')
                expect(panel).not_to_contain_text('lieve rialzo')
                panel.get_by_role('checkbox').last.click()
                expect(panel).to_contain_text('lieve rialzo')
                panel.locator('select').select_option('MTB')
                expect(panel).to_contain_text('discesa')
                fits()
                click('Salva rilievo')
                expect(page.get_by_text('Rilievo salvato nell’archivio della bici.')).to_be_visible()
                page.get_by_label('Destinazione').select_option(index=1)
                click('Salva rilievo')
                expect(page.get_by_text('Rilievo salvato nell’archivio della bici.')).to_be_visible()
                overlay.press('ArrowRight')
                expect(panel.get_by_role('checkbox').first).not_to_be_checked()
                expect(panel).not_to_contain_text('lieve rialzo')
                fits()
            if page.get_by_text('Prossima vista').count():
                click('Prossima vista')
        expect(page.get_by_text('3 di 3 foto presenti')).to_be_visible()
        click('Ruota 90°')
        expect(photo).to_have_attribute('style', 'transform: rotate(90deg);')
        previous = photo.get_attribute('src')
        gallery.set_input_files(dict(name='bad.png', mimeType='image/png', buffer=b'bad'))
        expect(page.get_by_role('alert')).to_be_visible()
        expect(photo).to_have_attribute('src', previous)
        gallery.set_input_files('public/icon-512.png')
        expect(photo).not_to_have_attribute('src', previous)
        assert photo.evaluate('img=>img.naturalWidth') == 512
        click('Rimuovi foto')
        expect(photo).to_have_count(0)
        expect(page.get_by_text('2 di 3 foto presenti')).to_be_visible()
        click('Torna alla dashboard')
        click('Foto statiche')
        expect(page.get_by_text('0 di 3 foto presenti')).to_be_visible()
        click('Torna alla dashboard')
        click('Video su rullo')
        fits()
        if width == 1366:
            # Una figura immobile deve restare senza cicli anche con la posa rilevata.
            from subprocess import run
            from tempfile import TemporaryDirectory
            from pathlib import Path
            with TemporaryDirectory() as folder:
                source = Path(folder) / 'bike.png'
                source.write_bytes(picture)
                movie = Path(folder) / 'test.webm'
                run(['ffmpeg','-loglevel','error','-loop','1','-i',str(source),
                     '-t','2.1','-r','15','-c:v','libvpx','-threads','2',str(movie)],check=True)
                page.locator('.trainer input[type=file]').set_input_files(movie)
                page.locator('.trainer select').select_option('1')
                page.locator('.trainer input[type=checkbox]').check()
                click('Analizza tratto')
                expect(page.locator('.trainer > section:not(.editor) > p[role=status]')).to_contain_text('0 giri completi',timeout=90000)
                assert int(page.get_by_text('campioni utilizzabili per il ginocchio').inner_text().split('/')[0]) > 0
                page.get_by_label('Andamento nel tratto').select_option('1')
                expect(page.locator('.trainer svg[role=img] circle').first).to_be_visible()
                expect(page.get_by_text('Qualità insufficiente. Ripeti la ripresa.')).to_be_visible()
                expect(page.locator('.assessment')).to_have_count(0)
                click('Successivo')
                click('Escludi campione')
                click('Reincludi campione')
                click('Rimuovi video')
                expect(page.locator('.trainer video')).to_have_count(0)
        click('Torna alla dashboard')
        click('Video senza rullo')
        fits()
        if width == 1366:
            with TemporaryDirectory() as folder:
                source = Path(folder) / 'bike.png'
                source.write_bytes(picture)
                movie = Path(folder) / 'pass.webm'
                run(['ffmpeg','-loglevel','error','-f','lavfi','-i','color=white:size=900x440:rate=15',
                     '-loop','1','-i',str(source),'-filter_complex','overlay=x=40+280*t:y=30',
                     '-t','1.5','-c:v','libvpx','-threads','2',str(movie)],check=True)
                page.locator('.trainer input[type=file]').set_input_files(movie)
                page.locator('.trainer select').select_option('1')
                page.locator('.trainer input[type=checkbox]').check()
                click('Analizza tratto')
                expect(page.locator('.pass')).to_be_visible(timeout=90000)
                print(page.locator('.pass').inner_text(),flush=True)
                click('Vai al campione più centrale')
                click('Escludi campione')
                expect(page.locator('.editor dd')).to_have_count(0)
                click('Reincludi campione')
                expect(page.locator('.assessment')).to_have_count(0)
                click('Rimuovi video')
        click('Torna alla dashboard')
        page.reload()
        click('Apri dashboard')
        select.select_option(value=select.locator('option', has_text='Anonimo').get_attribute('value'))
        click('Archivio sessioni (1)')
        click('Modifica sessione')
        page.locator('.archive section').first.locator('input').nth(1).fill('710')
        page.locator('.archive section').last.locator('input').nth(1).fill('705')
        page.get_by_label('Modifiche effettuate').fill('Sella più bassa')
        page.get_by_label('Osservazioni').fill('Verifica di prova')
        click('Salva sessione')
        expect(page.locator('.archive table')).to_contain_text('-5')
        if width == 360:
            import json
            from subprocess import check_output
            with page.expect_download() as job:
                click('Scarica JSON')
            doc = json.loads(job.value.path().read_text())
            assert doc['before']['source'].startswith('Foto laterale')
            assert doc['before']['angles'] == doc['after']['angles']
            assert doc['after']['setup']['height'] == '705'
            assert 'data:image' not in str(doc)
            with page.expect_download(timeout=30000) as job:
                click('Scarica PDF')
            pdf = job.value.path()
            assert pdf.read_bytes().startswith(b'%PDF')
            content = check_output(['pdftotext',str(pdf),'-']).decode()
            assert 'Sella più bassa' in content and 'Verifica di prova' in content and '705' in content
        click('Elimina sessione')
        click('Nuova sessione')
        page.get_by_label('Osservazioni').fill('Scheda manuale')
        click('Salva sessione')
        expect(page.get_by_text('Scheda manuale')).to_be_visible()
        click('Torna alla dashboard')
        click('Modifica profilo')
        expect(field('height')).to_have_value('170')
        field('height').fill('171')
        click('Salva scheda')
        click('Elimina bici')
        expect(page.get_by_text('Biciclette (1)')).to_be_visible()
        click('Elimina profilo')
        expect(select.locator('option')).to_have_count(1)
        click('Cancella tutti i dati locali')
        expect(page.get_by_text('Inizia dal ciclista')).to_be_visible()
        page.reload()
        expect(page.get_by_text('Crea profilo')).to_be_visible()
        assert not errors, errors
        print(f'OK {width}px')
        page.close()
        Thread(target=server.serve_forever, daemon=True).start()
    browser.close()
server.shutdown()
