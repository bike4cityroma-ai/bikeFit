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
        page.set_default_timeout(3000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('request', lambda r: None if r.url.startswith(url+'/') else errors.append(r.url))
        page.on('dialog', lambda d: d.accept())
        page.goto(url)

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
    browser.close()
server.shutdown()
