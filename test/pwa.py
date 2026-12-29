"""Prova il ciclo di vita PWA in un'origine temporanea, senza modificare dist."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from shutil import copytree, which
from subprocess import run
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright, expect

def accessible(page):
    page.add_script_tag(path='node_modules/axe-core/axe.min.js')
    issues = page.evaluate("""async () => (await axe.run(document,{
      runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
    })).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])""")
    assert not issues, issues

with TemporaryDirectory() as folder, sync_playwright() as pw:
    root = Path(folder)/'site'
    copytree('dist',root)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    context=pw.chromium.launch_persistent_context(str(Path(folder)/'profile'),executable_path=which('chromium'),
         viewport={'width':360,'height':800})
    page=context.pages[0]
    page.set_default_timeout(12000)
    page.goto(url)
    expect(page.get_by_text('Pronta offline',exact=True)).to_be_visible(timeout=30000)
    page.wait_for_function('!!navigator.serviceWorker.controller')
    cdp=context.new_cdp_session(page)
    cdp.send('Page.enable')
    manifest=cdp.send('Page.getAppManifest')
    assert not manifest['errors'],manifest['errors']
    issues=cdp.send('Page.getInstallabilityErrors')['installabilityErrors']
    print('Installabilità Chromium',issues,flush=True)
    assert not issues
    awaitable="""async () => {
      const names=(await caches.keys()).filter(n=>n.startsWith('bike4city-bikefit-'))
      const cache=await caches.open(names[0])
      return (await cache.keys()).map(req=>new URL(req.url).pathname).sort()
    }"""
    expected=sorted('/'+p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file() and p.name!='sw.js')
    assert page.evaluate(awaitable)==expected
    page.keyboard.press('Tab')
    expect(page.locator('.skip')).to_be_focused()
    page.keyboard.press('Enter')
    expect(page.locator('main')).to_be_focused()
    accessible(page)
    page.get_by_text('Crea profilo').click()
    accessible(page)
    page.get_by_text('Salva scheda').click()
    expect(page.get_by_text('Nuovo ciclista')).to_be_visible()
    accessible(page)
    cdp.send('Network.clearBrowserCache')
    context.set_offline(True)
    server.shutdown()
    cdp.send('Network.overrideNetworkState',dict(offline=True,latency=0,downloadThroughput=0,uploadThroughput=0))
    response=page.reload()
    assert response.from_service_worker
    expect(page.get_by_text('Senza rete')).to_be_visible()
    expect(page.get_by_text('Apri dashboard')).to_be_visible()
    for path in expected:
        assert page.evaluate('async path=>(await fetch(path)).ok',path),path
    context.set_offline(False)
    cdp.send('Network.overrideNetworkState',dict(offline=False,latency=0,downloadThroughput=-1,uploadThroughput=-1))
    Thread(target=server.serve_forever,daemon=True).start()
    html=root/'index.html'
    html.write_text(html.read_text().replace('Bike4City · BikeFit','BikeFit versione nuova'))
    run(['node','scripts/offline.mjs',str(root)],check=True)
    page.evaluate('async()=>{await (await navigator.serviceWorker.ready).update()}')
    update=page.get_by_role('button',name='Aggiorna BikeFit')
    expect(update).to_be_visible(timeout=30000)
    page.once('dialog',lambda dialog: dialog.dismiss())
    update.click()
    assert page.title()!='BikeFit versione nuova'
    page.once('dialog',lambda dialog: dialog.accept())
    update.click()
    expect(page).to_have_title('BikeFit versione nuova',timeout=20000)
    expect(page.get_by_text('Apri dashboard')).to_be_visible()
    assert page.evaluate('async()=> (await caches.keys()).length')==1
    # Un nuovo worker con modello non conforme non deve sostituire quello attivo.
    html.write_text(html.read_text().replace('BikeFit versione nuova','Versione incompleta'))
    run(['node','scripts/offline.mjs',str(root)],check=True)
    (root/'pose.task').write_bytes(b'incomplete')
    page.evaluate('async()=>{await (await navigator.serviceWorker.ready).update()}')
    expect(page.get_by_role('alert')).to_contain_text('Download incompleto',timeout=20000)
    assert page.reload().from_service_worker
    expect(page).to_have_title('BikeFit versione nuova')
    assert page.evaluate("async()=> (await (await fetch('/pose.task')).blob()).size")>5000000
    context.close()
    server.shutdown()
    print('OK PWA')
