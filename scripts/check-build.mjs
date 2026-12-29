import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const root=process.argv[2]||'dist'
const read=name=>readFileSync(join(root,name))
const worker=read('sw.js').toString()
const assets=JSON.parse(worker.match(/^const assets=(.*);$/m)[1])
const files=readdirSync(root,{recursive:true,withFileTypes:true})
 .filter(f=>f.isFile()&&f.name!=='sw.js')
 .map(f=>join(f.parentPath,f.name).slice(root.length+1).replaceAll('\\','/'))
const required=['index.html','manifest.webmanifest','pose.task','mediapipe-license.txt','icon-192.png','icon-512.png']
for(const name of required) assert.ok(files.includes(name),name)
assert.deepEqual(files.map(f=>'/'+f).sort(),Object.keys(assets).sort())
for(const name of files){
 assert.ok(required.includes(name)||/^assets\/[\w.-]+\.(js|css|woff2|wasm)$/.test(name),'File inatteso: '+name)
 const integrity='sha256-'+createHash('sha256').update(read(name)).digest('base64')
 assert.equal(assets['/'+name],integrity,name)
}
assert.equal(createHash('sha256').update(read('pose.task')).digest('hex'),
 '59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a')
assert.ok(files.some(f=>f.endsWith('.wasm')))
assert.ok(files.some(f=>f.startsWith('assets/pdf-')))
const html=read('index.html').toString()
assert.match(html,/connect-src 'self' blob:/)
for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) assert.ok(Object.hasOwn(assets,match[1]),match[1])
console.log('Pacchetto verificato:',files.length,'risorse locali e service worker')
