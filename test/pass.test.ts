import test from 'node:test'
import assert from 'node:assert/strict'
import {frame} from '../src/pose/points.ts'
import {evaluatePass} from '../src/video/pass.ts'
import type {Sample} from '../src/video/cycles.ts'

function crossing(xs:number[]):Sample[]{
 return xs.map((x,i)=>{
  const data=frame(1000,500)
  const row=data.points[0]
  row[0]={x:x+70,y:100,visibility:1}
  row[3]={x,y:200,visibility:1}
  row[4]={x:x+50,y:300,visibility:1}
  row[5]={x,y:420,visibility:1}
  return {time:i/15,image:'',data}
 })
}
for(const direction of [1,-1]){
 test('Selezione centrale in direzione '+direction,()=>{
  const result=evaluatePass(crossing([200,350,450,500,630,800].map(x=>500+direction*(x-500))),0)
  assert.equal(result.best?.i,3)
  assert.equal(result.usableFrames.length,4)
  assert.equal(result.problems.length,0)
 })
}
test('Fermo, passaggio incompleto o inversione',()=>{
 for(const xs of [[500,500,500],[300,360,450],[330,510,420,590]]){
  assert.ok(evaluatePass(crossing(xs),0).problems.length)
 }
})
test('Scala e altezza instabili',()=>{
 const samples=crossing([390,495,610])
 samples[0].data.points[0][0]!.y=50
 samples[2].data.points[0][3]!.y=250
 assert.equal(evaluatePass(samples,0).problems.length,2)
})
test('Esclusione, visibilità, correzione e lato',()=>{
 const samples=crossing([370,410,450,530,600])
 assert.equal(evaluatePass(samples,1).best,undefined)
 samples[2].excluded=true
 samples[1].data.points[0][4]!.visibility=.1
 assert.ok(evaluatePass(samples,0).problems.length)
 samples[1].data.points[0][4]!.manual=true
 assert.equal(evaluatePass(samples,0).problems.length,0)
})
