import {assets} from './assets'
import {useEffect, useRef} from 'react'
import {contours} from 'd3-contour'

// Synthetic elevation surface for the cover. Contours are computed once in map
// coordinates. Lift the layers once from a fixed viewpoint.
const N=320
const azimuth=.53
// Convert the actual product silhouette into an elevation field. A broad
// shoulder and a narrower bevel join the mark to the surrounding ridges.
function smooth(field:Float32Array,radius:number) {
  const axis=(values:Float32Array)=>{
    const temp=new Float32Array(N*N)
    for(let row=0;row<N;row++){
      let total=0
      for(let i=-radius;i<N;i++){
        if(i+radius<N)total+=values[row*N+i+radius]
        if(i>radius)total-=values[row*N+i-radius-1]
        if(i>=0)temp[i*N+row]=total/(radius*2+1)
      }
    }
    return temp
  }
  return axis(axis(field))
}
function buildMap(mark:HTMLImageElement){
  const surface=document.createElement('canvas')
  surface.width=surface.height=N
  const brush=surface.getContext('2d')!
  brush.translate(N/2,N/2)
  brush.rotate(-azimuth)
  brush.drawImage(mark,-.316*N,-.232*N,.632*N,.464*N)
  const pixels=brush.getImageData(0,0,N,N).data
  const ink=Float32Array.from({length:N*N},(_,i)=>pixels[i*4+3]/255)
  const bevel=smooth(smooth(ink,2),2)
  const shoulder=smooth(smooth(ink,10),9)
  const values=Array.from({length:N*N},(_,i)=>{
    const x=2*(i%N+.5)/N-1,y=2*(Math.floor(i/N)+.5)/N-1
    const u=Math.cos(azimuth)*x-Math.sin(azimuth)*y
    const v=Math.sin(azimuth)*x+Math.cos(azimuth)*y
    const hill=(a:number,b:number,w:number,h:number)=>Math.exp(-(((u-a)/w)**2+((v-b)/h)**2))
    const ridges=.61*hill(-.60,-.64,.37,.35)+.52*hill(.72,-.38,.26,.48)
      +.39*hill(-.82,.35,.24,.34)+.22*hill(.31,.85,.48,.27)
    const edge=(1-x**6)*(1-y**6)
    const drift=.053*Math.sin(9*x+5*y)*Math.sin(7*y-4*x)+.024*Math.sin(14*x-8*y)
    const base=edge*(.12+ridges+drift+.35*hill(0,0,.84,.85))
    const influence=Math.min(1,shoulder[i]*2.55)
    const crest=.62+.119*bevel[i]+.115*ink[i]
    return base+(crest-base)*Math.max(influence,bevel[i],ink[i])
  })
  const levels=Array.from({length:48},(_,i)=>.015+i*.0176)
  return contours().size([N,N]).thresholds(levels)(values).map(contour=>{
    const path=new Path2D()
    for(const polygon of contour.coordinates) for(const ring of polygon) {
      ring.forEach(([x,y],i)=> i?path.lineTo(x/N*2-1,y/N*2-1):path.moveTo(x/N*2-1,y/N*2-1))
      path.closePath()
    }
    return {path,z:contour.value}
  })
}
let cached: ReturnType<typeof buildMap> | undefined

const duration=3200
let revealed=false
export default function Terrain() {
  const canvas=useRef<HTMLCanvasElement>(null)
  const time=useRef(revealed?duration:0)
  useEffect(()=>{
    const node=canvas.current!
    const ctx=node.getContext('2d')
    if (!ctx) return
    const stamp=new Image()
    let map=cached
    let frame=0, previous=0, ratio=1
    function draw(c:CanvasRenderingContext2D,t:number) {
      if(!map)return
      const ease=(n:number)=>{const x=Math.max(0,Math.min(1,n)); return x*x*(3-2*x)}
      const lift=ease((t-160)/2680)
      const split=ease(t/1600)
      const dx=276*Math.cos(azimuth), dy=276*Math.sin(azimuth)
      const pitch=.67, scale=6+147*lift
      const center=330+16*lift
      c.setTransform(ratio,0,0,ratio,0,0)
      c.clearRect(0,0,800,700)
      // Transform vector paths rather than scaling the stroke widths in perspective.
      const plane=(z:number,drop=0)=>new DOMMatrix([dx,pitch*dy,-dy,pitch*dx,400,center-scale*z+drop])
      const pathAt=(path:Path2D,z:number,drop=0)=>{
        const projected=new Path2D()
        projected.addPath(path,plane(z,drop))
        return projected
      }
      const gap=3+41*split
      for(let i=2;i>=0;i--){
        const base=pathAt(map[0].path,0,i*gap)
        c.fillStyle=i===0?'#111528':i===1?'#11142a':'#0c1020'
        c.fill(base)
        c.save()
        c.clip(base)
        c.strokeStyle=i?'#5d5c9b52':'#7c8fe22b'
        c.lineWidth=.85
        const grid=new Path2D()
        for(let n=-18;n<=18;n++){
          const v=n/18
          grid.moveTo(v,-1); grid.lineTo(v,1)
          grid.moveTo(-1,v); grid.lineTo(1,v)
        }
        c.stroke(pathAt(grid,0,i*gap))
        c.restore()
        c.lineWidth=1.4
        c.strokeStyle=i===2?'#514e80':i===1?'#7868b0':'#a495eb'
        c.stroke(base)
      }
      for(const [i,{path,z}] of map.entries()){
        const rise=ease((t-290-860*z)/1900)
        const profile=pathAt(path,z,-(1-rise)*z*(6-scale))
        const level=Math.min(1,z*1.2)
        if(z>.815){
          // The cap uses the same Signature Violet as the dark workspace mark.
          c.fillStyle='#756EFC'
        } else if(z>.73) c.fillStyle='#4934c0'
        else c.fillStyle='rgb('+(18+35*level)+' '+(22+25*level)+' '+(45+86*level)+')'
        c.fill(profile,'evenodd')
        c.strokeStyle=z>.815?'#756EFC':z>.73?'#978efe':i%5===0?'#ccc4ff':'rgba(158,146,247,'+(.38+.42*level)+')'
        c.lineWidth=i%5===0?1.65:1.05
        c.stroke(profile)
      }
    }
    const fit=()=>{
      const width=Math.round(node.clientWidth*Math.min(devicePixelRatio,2))
      if(!width) return
      ratio=width/800
      node.width=width;node.height=Math.round(ratio*700)
      draw(ctx,time.current)
    }
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    const animate=(now:number)=>{
      if(!map)return
      if(!previous)previous=now-time.current
      time.current=media.matches?duration:Math.min(duration,now-previous)
      draw(ctx,time.current)
      if(time.current<duration)frame=requestAnimationFrame(animate)
      else revealed=true
    }
    const begin=()=>{
      cancelAnimationFrame(frame)
      if(media.matches)time.current=duration
      fit()
      if(time.current<duration)frame=requestAnimationFrame(animate)
      else revealed=true
    }
    const observer=new ResizeObserver(fit)
    observer.observe(node)
    media.addEventListener('change',begin)
    if(!map){
      stamp.onload=()=>{
        map=cached??=buildMap(stamp)
        begin()
      }
      stamp.src=assets.mark
    } else begin()
    return ()=>{stamp.onload=null;cancelAnimationFrame(frame);observer.disconnect();media.removeEventListener('change',begin)}
  },[])
  return <div className="terrain" aria-hidden="true">
    <canvas ref={canvas} width="800" height="700" />
  </div>
}
