import test from 'node:test'
import assert from 'node:assert/strict'
import { internalDeg, sideAngles } from '../src/geometry/angles.ts'

const p = (x: number, y: number) => ({x, y})
const origin = p(0, 0)
const right = p(1, 0)
function close(value: number | null, expected: number) {
  assert.ok(value !== null && Math.abs(value - expected) < 1e-9, String(value))
}

for (const deg of [0, 0.00001, 30, 45, 90, 120, 150, 179.99999, 180]) {
  test('Angolo interno di ' + deg + '° in entrambi i versi', () => {
    const rad = deg * Math.PI / 180
    for (const sign of [-1, 1]) {
      const end = p(Math.cos(rad), sign * Math.sin(rad))
      close(internalDeg(right, origin, end), deg)
      close(internalDeg(end, origin, right), deg)
    }
  })
}

const pose = {
  shoulder: p(1,-1), elbow: p(2,-1), wrist: p(3,0),
  hip: origin, knee: right, ankle: p(1,2), heel: p(0,3), forefoot: p(2,3)
}

test('Vertici e riferimenti anatomici su una posa sintetica', () => {
  const a = sideAngles(pose)
  close(a.hipInternalDeg, 45)
  close(a.trunkFromHorizontalDeg, 45)
  close(a.elbow.internalDeg, 135)
  close(a.elbow.flexionDeg, 45)
  close(a.knee.internalDeg, 90)
  close(a.ankleDeg, 90)
  close(sideAngles({...pose, forefoot:p(2,5)}).ankleDeg, 135)
})

test('Ginocchio a 150° interni e gomito esteso', () => {
  const a = sideAngles({...pose, ankle:p(1+Math.sqrt(3),1), wrist:p(3,-1)})
  close(a.knee.internalDeg, 150)
  close(a.knee.flexionDeg, 30)
  close(a.elbow.flexionDeg, 0)
})

test('Busto verticale e orizzontale', () => {
  close(sideAngles({...pose, shoulder:p(0,-2)}).trunkFromHorizontalDeg, 90)
  close(sideAngles({...pose, shoulder:p(-1,0)}).trunkFromHorizontalDeg, 0)
})

test('Traslazione, specchio e scala uniforme', () => {
  const mirrored = Object.fromEntries(Object.entries(pose).map(
    ([key, {x,y}]) => [key, p(640-10*x, 120+10*y)]))
  assert.deepEqual(sideAngles(mirrored), sideAngles(pose))
})

test('Punti mancanti o coincidenti invalidano solo le misure dipendenti', () => {
  const a = sideAngles({...pose, wrist:null, ankle:right, hip:undefined})
  assert.deepEqual(a.knee, {internalDeg:null, flexionDeg:null})
  assert.equal(a.elbow.flexionDeg, null)
  assert.equal(a.ankleDeg, null)
  assert.equal(a.trunkFromHorizontalDeg, null)
  const b = sideAngles({...pose, heel:pose.forefoot})
  assert.equal(b.ankleDeg, null)
  close(b.knee.flexionDeg, 90)
})

test('Coordinate non finite e scale estreme', () => {
  for (const x of [NaN, Infinity, -Infinity])
    assert.equal(internalDeg(right, origin, p(x,1)), null)
  for (const k of [1e-250, 1e250])
    close(internalDeg(p(k,0), origin, p(-k,k)), 135)
})

test('Verifica indipendente con prodotto scalare e arccos su 360 direzioni',()=>{
 for(let degree=0;degree<360;degree++){
  const t=degree*Math.PI/180
  const x=4*Math.cos(t),y=4*Math.sin(t)
  const expected=Math.acos(Math.max(-1,Math.min(1,(3*x+4*y)/(5*Math.hypot(x,y)))))*180/Math.PI
  close(internalDeg(p(103,204),p(100,200),p(100+x,200+y)),expected)
 }
})
