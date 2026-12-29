import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

const root=process.argv[2]||'dist'
const worker=readFileSync('scripts/worker.js','utf8')
const files=readdirSync(root,{recursive:true,withFileTypes:true})
 .filter(f=>f.isFile()&&f.name!=='sw.js')
 .map(f=>join(f.parentPath,f.name)).sort()
const entries={}
for(const path of files){
 const url='/'+path.slice(root.length+1).replaceAll('\\','/')
 const digest=createHash('sha256').update(readFileSync(path)).digest('base64')
 entries[url]='sha256-'+digest
}
const source='const assets='+JSON.stringify(entries)+';\n'+worker
const version=createHash('sha256').update(source).digest('hex').slice(0,20)
writeFileSync(join(root,'sw.js'),"const version='"+version+"';\n"+source)
console.log('BikeFit offline',version,files.length,'risorse')
