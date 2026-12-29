import test from 'node:test'
import assert from 'node:assert/strict'
import {createSession,comparison,report,snapshot} from '../src/archive/session.ts'
const bike={id:'b1',data:{model:'City',height:'710',tilt:'0',notes:'privato'}}
test('Quote indipendenti e delta con segno',()=>{
 const s=createSession(bike)
 s.after=snapshot({...bike,data:{height:'705',tilt:'1.5'}})
 assert.deepEqual(comparison(s).map(row=>row[3]),['-5','+1.5'])
 assert.equal(s.before.setup.height,'710')
})
test('Il valore nullo non è uno zero e i dati privati sono esclusi',()=>{
 const s=createSession(bike)
 const doc=report(s)
 assert.equal(doc.comparison[1][1],'0')
 assert.equal(doc.comparison[1][3],'—')
 assert.equal(JSON.stringify(doc).includes('privato'),false)
 assert.ok(!('id' in doc))
})
test('Le misure sono accoppiate per nome',()=>{
 const s=createSession(bike)
 s.before.angles={Anca:'120.3',Gomito:'20'}
 s.after.angles={Gomito:'25',Anca:'111.2'}
 assert.deepEqual(comparison(s).slice(-2).map(row=>row[3]),['-9.1','+5'])
})

import {manualIssue,angleNames} from '../src/archive/session.ts'
test('Angoli manuali supplementari, incompleti o incoerenti',()=>{
 for(const [a,b] of [[0,1],[4,5]]){
  const pair=(x:string,y:string)=>({[angleNames[a]]:x,[angleNames[b]]:y})
  assert.equal(manualIssue(pair('0','180')),'')
  assert.equal(manualIssue(pair('30','')),'')
  assert.equal(manualIssue(pair('30.1','150')),'')
  assert.ok(manualIssue(pair('40','150')))
 }
 assert.ok(manualIssue({[angleNames[3]]:'91'}))
})
