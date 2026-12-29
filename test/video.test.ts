import test from 'node:test'
import assert from 'node:assert/strict'
import {analyze,rate,type Sample} from '../src/video/cycles.ts'
import {frame} from '../src/pose/points.ts'

function pedal(period=15):Sample[]{
 return Array.from({length:47},(_,i)=>{
  const data=frame(600,600)
  const row=data.points[0]
  const angle=(i-1)*Math.PI*2/period
  row[3]={x:200,y:180,visibility:1}
  row[4]={x:300,y:280,visibility:1}
  row[5]={x:250+60*Math.sin(angle),y:420-60*Math.cos(angle),visibility:1}
  return {data,time:i/rate,image:''}
 })
}
test('Due cicli completi e un ultimo incompleto',()=>{
 const result=analyze(pedal(),0)
 assert.equal(result.cycles.length,2)
 assert.equal(result.rows[1].phase,'Punto alto')
 assert.equal(result.rows[5].phase,'Discesa')
 assert.equal(result.rows[result.cycles[0].bottom].phase,'Punto basso')
 assert.equal(result.rows[13].phase,'Risalita')
 assert.equal(result.rows[40].phase,'Fuori ciclo')
 assert.ok(result.reliable)
 assert.ok(result.ranges[0]!.max>result.ranges[0]!.min)
 assert.equal(result.ranges[1],null)
 assert.equal(result.ranges[0]?.count,31)
})
test('Il lato non visibile e il video fermo non generano estremi',()=>{
 const data=pedal()
 assert.equal(analyze(data,1).valid,0)
 const still=analyze(data.map(s=>({...s,data:data[0].data})),0)
 assert.equal(still.cycles.length,0)
 assert.ok(still.ranges.every(r=>!r))
})
test('Esclusione e scarsa visibilità interrompono un giro',()=>{
 const data=pedal()
 data[6].excluded=true
 assert.equal(analyze(data,0).cycles.length,1)
 data[6].excluded=false
 data[23].data.points[0][5]!.visibility=.1
 assert.equal(analyze(data,0).reliable,false)
})
test('Copertura insufficiente e frequenza fuori dai limiti',()=>{
 const data=pedal()
 data.slice(34).forEach(s=>s.excluded=true)
 assert.equal(analyze(data,0).cycles.length,2)
 assert.ok(analyze(data,0).ranges.every(v=>!v))
 assert.equal(analyze(pedal(6),0).cycles.length,0)
})

test('Una piccola inversione in discesa non interrompe la pedalata',()=>{
 const data=pedal()
 for(const i of [4,19]) data[i].data.points[0][5]!.y=data[i-1].data.points[0][5]!.y-1
 const result=analyze(data,0)
 assert.deepEqual(result.cycles.map(c=>[c.start,c.end]),[[1,16],[16,31]])
})
