import test from 'node:test'
import assert from 'node:assert/strict'
import {frame,preferredSide,measurements,usable} from '../src/pose/points.ts'

test('Indici MediaPipe sinistri e destri in pixel su foto rettangolare',()=>{
 const points=Array.from({length:33},(_,i)=>({x:i/40,y:0.5,visibility:1}))
 const [left,right]=frame(400,200,points).points
 assert.deepEqual(left.map(p=>Math.round(p!.x)),[110,130,150,230,250,270,290,310])
 assert.deepEqual(right.map(p=>Math.round(p!.x)),[120,140,160,240,260,280,300,320])
 assert.equal(left[0]?.y,100)
})
test('Punti fuori foto, soglia e correzione manuale',()=>{
 const data=Array.from({length:33},()=>({x:0.5,y:0.5,visibility:0.65}))
 data[11].x=-0.1
 data[23].x=0
 data[25].visibility=0.64
 data[27].y=1
 const row=frame(800,600,data).points[0]
 assert.equal(row[0],null)
 assert.ok(usable(row[3]))
 assert.equal(measurements(row).knee.flexionDeg,null)
 row[4]={...row[4]!,manual:true}
 assert.equal(measurements(row).knee.flexionDeg,90)
})

test('Una visibilità non valida viene esclusa dal calcolo',()=>{
 for(const visibility of [NaN,Infinity,-1,1.1]){
  const points=Array.from({length:33},()=>({x:0.5,y:0.5,visibility}))
  const marker=frame(600,400,points).points[0][0]
  assert.equal(marker?.visibility,0)
  assert.equal(usable(marker),false)
 }
})

test('Lato iniziale per ginocchio completo, copertura e visibilità',()=>{
 const f=frame(200,100,Array.from({length:33},()=>({x:.5,y:.5,visibility:.8})))
 assert.equal(preferredSide(f),0)
 f.points[1][3]!.visibility=.9
 assert.equal(preferredSide(f),1)
 f.points[1][0]=null
 assert.equal(preferredSide(f),0)
 f.points[0][4]=null
 f.points[1][1]=null
 assert.equal(preferredSide(f),1)
})
