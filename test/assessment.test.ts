import test from 'node:test'
import assert from 'node:assert/strict'
import {compareKnee,evaluate,profiles} from '../src/assessment/rules.ts'
import {types} from '../src/model.ts'
import {frame} from '../src/pose/points.ts'

function sample(){
 const data=frame(600,600)
 for(const [i,row] of data.points.entries()){
  const x=150+i*300
  row[3]={x,y:50,visibility:1}
  row[4]={x:x+50,y:250,visibility:1}
  row[5]={x,y:450,visibility:1}
 }
 return data
}
test('Estremi inclusi e arrotondamento come in schermata',()=>{
 for(const a of [24.99,25,30,35,35.01]) assert.equal(compareKnee(a).trial,null)
 assert.match(compareKnee(24.9).trial!,/abbassamento/)
 assert.match(compareKnee(35.1).trial!,/rialzo/)
})
test('Ogni profilo dispone di una guida distinta',()=>{
 assert.deepEqual(Object.keys(profiles),types)
 assert.equal(new Set(Object.values(profiles)).size,7)
})
test('Conferma obbligatoria e conteggio manuale',()=>{
 const data=sample()
 assert.equal(evaluate(data,0,true,false).kind,'pending')
 data.points[0][4]!.manual=true
 const r=evaluate(data,0,true,true)
 assert.ok(r.kind==='lateral')
 assert.equal(r.manual,1)
 assert.equal(r.value,28.1)
})
test('Gamba opposta non richiesta di lato, necessaria di fronte',()=>{
 const data=sample()
 data.points[1][3]=null
 assert.equal(evaluate(data,0,true,true).kind,'lateral')
 assert.equal(evaluate(data,0,false,true).kind,'retake')
})
test('Visibilità bassa, segmenti corti, ordine errato o posa estrema',()=>{
 for(const change of [{visibility:0.64},{x:150,y:51},{y:490},{x:150},{x:310}]){
  const data=sample()
  Object.assign(data.points[0][4]!,change)
  assert.equal(evaluate(data,0,true,true).kind,'retake')
 }
})
test('Scostamento apparente bilaterale senza indicazione di regolazione',()=>{
 const data=sample()
 data.points[1][4]!.x=450
 const result=evaluate(data,1,false,true)
 assert.ok(result.kind==='frontal')
 assert.equal(Math.round(result.difference),28)
 assert.ok(!('trial' in result))
})
