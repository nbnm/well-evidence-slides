import {assets} from './assets'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ArrowRight, List, Maximize, Minimize, RotateCcw, X } from 'lucide-react'
import { Story, chapters, appendix, Powered, type Topic, type ImageInfo } from './Story'
import Terrain from './Terrain'
import './presentation.css'
import './adapt.css'
import './case.css'
import './show.css'
import './revision.css'
import './chat.css'
import {DetailMap} from './DetailMap'

const aliases: Record<string,Topic> = {
  demo:'inventory', procedures:'test-reports', production:'production', handover:'records', value:'engagement', 'cited-answer':'inventory',
  outlook:'contacts', reply:'contacts', source:'contacts'
}
function readRoute():Topic {
  const anchor=location.hash.slice(1)
  return chapters.find(([key])=>key===anchor)?.[0] ?? (Object.hasOwn(aliases,anchor)?aliases[anchor]:'main')
}
type Overlay = 'contents' | 'details' | ImageInfo
function Popup({overlay,close,select,topic}:{overlay:Overlay;close:()=>void;select:(topic:Topic)=>void;topic:Topic}){
  const node=useRef<HTMLDialogElement>(null)
  const photo=typeof overlay==='object'
  const [large,setLarge]=useState(false)
  useLayoutEffect(()=>{
    const modal=node.current!
    const before=document.activeElement
    modal.showModal()
    return ()=>{modal.close();if(before instanceof HTMLElement)before.focus({preventScroll:true})}
  },[])
  return <dialog ref={node} aria-label={photo?'Enlarged workspace capture':overlay}
          className={photo?'picture':overlay==='details'?'overlay technical':'overlay'} onCancel={close}
          onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <div className="modal-content">
      <button className="icon dismiss" aria-label="Close" onClick={close}><X/></button>
      {photo?<button className={'fullshot'+(large?' actual':'')} aria-label={large?'Fit image':'Zoom in'} onClick={()=>setLarge(!large)}>
        <img src={overlay.src} alt={overlay.alt}/>
      </button>:overlay==='contents'?<div className="contents">
        <h2>Contents</h2>
        <nav aria-label="Presentation sections">
          {[...chapters,appendix].map(([key,title])=><button key={key} aria-current={key===topic?'page':undefined} onClick={()=>select(key)}>{title}<ArrowRight/></button>)}
        </nav>
        <p>← → Navigate &nbsp; · &nbsp; M Contents &nbsp; · &nbsp; Esc Close</p>
      </div>:<DetailMap/>}
    </div>
  </dialog>
}
function App(){
 const [topic,setRoute]=useState(readRoute)
 const index=chapters.findIndex(([id])=>id===topic)
 const first=index===0,last=index===chapters.length-1
 const [overlay,setOverlay]=useState<Overlay|null>(null)
 const [full,setFull]=useState(!!document.fullscreenElement)
 const [alert,setAlert]=useState('')
 const main=useRef<HTMLElement>(null)
 const touch=useRef<{x:number,y:number}|null>(null)
 useEffect(()=>{
   function changed(){setOverlay(null);setRoute(readRoute())}
   function fs(){setFull(!!document.fullscreenElement)}
   window.addEventListener('hashchange',changed)
   document.addEventListener('fullscreenchange',fs)
   return ()=>{
     window.removeEventListener('hashchange',changed)
     document.removeEventListener('fullscreenchange',fs)
   }
 },[])
 const name=topic===appendix[0]?appendix[1]:chapters[index][1]
 useLayoutEffect(()=>{
   document.title= (first?'':name+' · ')+'Well Evidence Workspace · T1A'
   main.current?.scrollTo(0,0)
   main.current?.focus({preventScroll:true})
 },[topic])
 const jump=useCallback((id:string)=>{
   setOverlay(null)
   if(location.hash.slice(1)!==id)location.hash=id
 },[])
 const go=useCallback((dir:number)=>{
   if(index<0){jump(dir<0?'pilot':'main');return}
   const next=chapters[index+dir]?.[0]
   if(next)jump(next)
 },[index,jump])
 const fullscreen=useCallback(async()=>{
   try{
     if(document.fullscreenElement) await document.exitFullscreen()
     else await document.documentElement.requestFullscreen()
   }catch{setAlert('Full screen is unavailable here. Use your browser’s full-screen command.');window.setTimeout(()=>setAlert(''),4500)}
 },[])
 useEffect(()=>{
   function keys(e:KeyboardEvent){
     if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||overlay||document.querySelector("dialog[open]")||e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return
     const key=e.key.toLowerCase()
     if(key===' ' && e.target instanceof HTMLElement && e.target.closest('button,a'))return
     if(['arrowright','arrowdown','pagedown',' '].includes(key))go(e.shiftKey&&key===' '?-1:1)
     else if(['arrowleft','arrowup','pageup'].includes(key))go(-1)
     else if(key==='home')jump('main')
     else if(key==='end')jump('pilot')
     else if(key==='m')setOverlay('contents')
     else if(key==='f'&&document.fullscreenEnabled)void fullscreen()
     else return
     e.preventDefault()
   }
   window.addEventListener('keydown',keys)
   return ()=>window.removeEventListener('keydown',keys)
 },[go,jump,overlay,fullscreen])
 const cover=<section className="cover">
   <div className="title-block">
     <h1>Well Evidence<br/><span>Workspace</span></h1>
     <p>Connect well records to production data.<br className="wide"/> Get answers you can verify.</p>
   </div>
   <Terrain/>
 </section>
 const stepLabel=chapters[index+1]?.[1]
 return <div className={'deck '+(first?'opening':'inner')}>
   <header>
     <button type="button" className="brand" aria-label="T1A · Return to cover" onClick={()=>jump('main')}>
      <img className="t1a" src={assets.t1a} alt="T1A"/>
      {!first&&<span><img src={assets.mark} alt=""/>Well Evidence Workspace</span>}
     </button>
     <div className="tools">
       <button className="menu" aria-label="Contents" title="Contents (M)" aria-haspopup="dialog" onClick={()=>setOverlay('contents')}><List/><span>Contents</span></button>
       {document.fullscreenEnabled&&<button className="icon" title="Full screen (F)" aria-label={full?'Exit full screen':'Full screen'} onClick={fullscreen}>{full?<Minimize/>:<Maximize/>}</button>}
     </div>
   </header>
   <main tabIndex={-1} ref={main} aria-label={name}
     onTouchStart={e=>{
       const t=e.touches[0]
       touch.current=e.touches.length!==1||(e.target as Element).closest('input,textarea,button,a')?null:{x:t.clientX,y:t.clientY}
     }}
     onTouchEnd={e=>{
       const t=touch.current;touch.current=null
       if(!t)return
       const dx=e.changedTouches[0].clientX-t.x,dy=e.changedTouches[0].clientY-t.y
       if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.7)go(dx<0?1:-1)
     }}>
     <div className="scene" key={topic}>
       {first?cover:
       <Story topic={topic} zoom={setOverlay} details={()=>setOverlay('details')}/>}
     </div>
   </main>
   <footer>
     {topic==='architecture'?<span/>:<Powered/>}
     <nav aria-label="Presentation controls" className="arrows">
       {!first&&<button className="arrow" aria-label="Previous" title="Previous (←)" onClick={()=>go(-1)}><ArrowLeft/></button>}
       {last?<button className="arrow" aria-label="Return to cover" title="Return to cover" onClick={()=>jump('main')}><RotateCcw/></button>:
       <button className={'arrow next'+(first?' start':'')} aria-label="Next" title={stepLabel+' (→)'} onClick={()=>go(1)}>{first&&<span>Begin</span>}<ArrowRight/></button>}
     </nav>
   </footer>
   <div className="sr" aria-live="polite">{name}</div>
   {alert&&<div className="warning" role="alert">{alert}</div>}
   {overlay&&<Popup overlay={overlay} topic={topic} select={jump} close={()=>setOverlay(null)}/>}
 </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
