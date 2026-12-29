"""Collaudo isolato di recupero, concorrenza e accessibilità della beta."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright, expect

server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='dist'))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    context=browser.new_context(viewport={'width':320,'height':750},has_touch=True)
    page=context.new_page()
    page.set_default_timeout(10000)
    page.on('dialog',lambda d:d.accept())
    page.add_init_script("""const realOpen=indexedDB.open.bind(indexedDB)
      indexedDB.open=(...args)=>{indexedDB.open=realOpen;throw new Error('test')}""")
    page.goto(url)
    page.add_script_tag(path='node_modules/axe-core/axe.min.js')
    issues=[]
    def audit(label):
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),label
        failures=page.evaluate("""async()=> (await axe.run(document,{
            runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
        })).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])""")
        if failures:
            issues.append((label,failures))
            print(label,failures,flush=True)
    def tap(name):
        page.get_by_role('button',name=name,exact=True).first.tap()
    expect(page.get_by_role('alert')).to_contain_text('Archivio non disponibile')
    tap('Riprova apertura archivio')
    tap('Crea profilo')
    tap('Salva scheda')
    tap('Aggiungi bici')
    audit('Bici')
    page.locator('[name=model]').fill('Beta')
    tap('Salva scheda')
    tap('Foto statiche')
    page.locator('[capture]').set_input_files('public/icon-192.png')
    tap('Inserisci punti a mano')
    audit('Editor')
    tap('Torna alla dashboard')
    tap('Video senza rullo')
    page.locator('input[type=file]').set_input_files(dict(name='guasto.mp4',mimeType='video/mp4',buffer=b'No video'))
    expect(page.get_by_role('alert')).to_contain_text('Video non leggibile')
    tap('Rimuovi video')
    audit('Video')
    tap('Torna alla dashboard')
    tap('Archivio sessioni (0)')
    tap('Nuova sessione')
    block=page.locator('.archive section').first
    block.locator('summary').tap()
    block.get_by_label('Ginocchio · interno').fill('150')
    block.get_by_label('Ginocchio · flessione').fill('40')
    tap('Salva sessione')
    expect(page.get_by_role('alert')).to_contain_text('180°')
    audit('Angoli manuali')
    block.get_by_label('Ginocchio · flessione').fill('30')
    tap('Salva sessione')
    expect(page.locator('table')).to_contain_text('150')
    audit('Report')
    tap('Torna alla dashboard')
    other=context.new_page()
    other.goto(url)
    other.get_by_text('Apri dashboard').click()
    other.get_by_text('Modifica profilo').click()
    tap('Modifica profilo')
    page.locator('[name=name]').fill('Primo')
    tap('Salva scheda')
    expect(page.get_by_role('button',name='Modifica profilo')).to_be_visible()
    other.locator('[name=name]').fill('Secondo')
    other.get_by_text('Salva scheda').click()
    expect(other.get_by_role('alert')).to_contain_text('Operazione non riuscita')
    other.reload()
    other.get_by_text('Apri dashboard').click()
    expect(other.locator('option')).to_contain_text('Primo')
    assert not issues,issues
    browser.close()
    print('OK beta')
server.shutdown()
