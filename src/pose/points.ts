import {sideAngles, type Point, type SidePose} from '../geometry/angles.ts'

export const names = ['Spalla','Gomito','Polso','Anca','Ginocchio','Caviglia','Tallone','Avampiede']
const ids = [11,13,15,23,25,27,29,31]
const keys = ['shoulder','elbow','wrist','hip','knee','ankle','heel','forefoot'] as const
export const links = [[0,1],[1,2],[0,3],[3,4],[4,5],[5,6],[6,7],[7,5]]
export type Marker = Point & {visibility:number, manual?:boolean}
export type Frame = {width:number,height:number,points:(Marker|null)[][]}
export function frame(width:number,height:number, landmarks:readonly (Point & {visibility:number})[]=[]):Frame {
  const points=[0,1].map(side=>ids.map(id=>{
    const p=landmarks[id+side]
    if(!p || !(p.x>=0 && p.x<=1 && p.y>=0 && p.y<=1)) return null
    return {x:p.x*width,y:p.y*height,visibility:Number.isFinite(p.visibility)&&p.visibility>=0&&p.visibility<=1?p.visibility:0}
  }))
  return {width,height,points}
}
export const usable=(p:Marker|null)=>!!p && (!!p.manual || p.visibility>=0.65)
export function measurements(points:(Marker|null)[]) {
  const pose:SidePose={}
  points.forEach((p,i)=>{if(usable(p)) pose[keys[i]]=p})
  return sideAngles(pose)
}

// Prima la geometria del ginocchio, poi copertura e visibilità.
export function preferredSide({points}:Frame){
 const score=(row:(Marker|null)[])=>{
  const valid=row.filter(usable)
  return (row.slice(3,6).every(usable)?10:0)+valid.length+valid.reduce((sum,p)=>sum+(p?.visibility??0),0)/10
 }
 return Number(score(points[1])>score(points[0]))
}
