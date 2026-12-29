import {PoseLandmarker} from '@mediapipe/tasks-vision'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'
import {frame} from './points'

export async function detect(image:HTMLImageElement, turn:number){
  const canvas=document.createElement('canvas')
  const w=image.naturalWidth, h=image.naturalHeight
  const scale=Math.min(1,1600/Math.max(w,h))
  canvas.width=Math.round((turn%180?h:w)*scale)
  canvas.height=Math.round((turn%180?w:h)*scale)
  const ctx=canvas.getContext('2d')!
  ctx.translate(canvas.width/2,canvas.height/2)
  ctx.rotate(turn*Math.PI/180)
  ctx.drawImage(image,-w*scale/2,-h*scale/2,w*scale,h*scale)
  const model=await PoseLandmarker.createFromOptions({wasmLoaderPath,wasmBinaryPath},{
    baseOptions:{modelAssetPath:'/pose.task',delegate:'CPU'},runningMode:'IMAGE',numPoses:2
  })
  try{
    const result=model.detect(canvas)
    if(result.landmarks.length!==1) return result.landmarks.length?'multiple':'empty'
    return frame(turn%180?h:w,turn%180?w:h,result.landmarks[0])
  }finally{model.close()}
}

export function videoModel(){
  return PoseLandmarker.createFromOptions({wasmLoaderPath,wasmBinaryPath},{
    baseOptions:{modelAssetPath:'/pose.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:2
  })
}
