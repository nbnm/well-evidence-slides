import {assets} from './assets'
import {useEffect, useState} from 'react'
import {FileText, Mail, Pause, Pencil, Play, RotateCcw, SkipForward} from 'lucide-react'
import {citedReport, draft, questions, reports, subject, type Report} from './kingsnake'

const checks=['Checking evidence…','Verifying the response…']
const turns={
 'kingsnake-tests':{name:'Find Kingsnake’s tests',prompt:questions[0],Answer:InventoryCheck,tasks:checks},
 'four-wells':{name:'Compare Verde Gallup wells',prompt:questions[1],Answer:FieldComparison,tasks:checks},
 'test-reports':{name:'Verify the measurements',prompt:questions[2],Answer:Measurements,tasks:['Checking documents…',...checks]},
 contacts:{name:'Find a contact',prompt:questions[3],Answer:SignOff,tasks:['Checking documents…',...checks]},
 draft:{name:'Ask Jason about Kingsnake',prompt:questions[4],Answer:Draft,tasks:['Verifying the email draft…']}
} as const
type Turn=keyof typeof turns
function FileCitation({file}:{file:Report}){
 return <span className="citation">
  <FileText aria-hidden="true"/><span>{file.title}</span>
 </span>
}
function InventoryCheck(){
 return <>
  <p>I found <b>no files classified as well performance tests</b> for Kingsnake 34-6.</p>
  <div className="inventory-result">
   <strong>Kingsnake 34-6</strong>
   <span>Well performance test</span><b>0 matches</b>
  </div>
  <p className="secondary-answer">Some files are unclassified. I can’t tell from the inventory whether a test took place.</p>
 </>
}
function FieldComparison(){
 return <>
  <p>All three other wells in Verde Gallup have performance test reports. I found <b>{reports.reduce((n,r)=>n+r.count,0)} files</b> in total.</p>
  <table className="peer-table" aria-label="Performance test documents across the field">
   <thead><tr><th scope="col">Well</th><th scope="col">Reports</th><th scope="col">Example file</th></tr></thead>
   <tbody>
    <tr className="target-well"><th scope="row">Kingsnake 34-6</th><td>0</td><td>None visible</td></tr>
    {reports.map(r=><tr key={r.well}><th scope="row">{r.well}</th><td>{r.count}</td><td><FileCitation file={r}/></td></tr>)}
   </tbody>
  </table>
  <p className="secondary-answer">I’ve checked the inventory. Shall I open one report per well to verify the tests?</p>
 </>
}
function Measurements(){
 return <>
  <p>Each report confirms an <b>acoustic fluid-level test</b>. These are the measurements on page 1.</p>
  <table className="peer-table measured" aria-label="Measured fluid levels from page one of each report">
   <thead><tr><th scope="col">Well</th><th scope="col">Fluid level</th><th scope="col">Source · page 1</th></tr></thead>
   <tbody>{reports.map(r=><tr key={r.well}>
    <th scope="row">{r.well}</th><td><b>{r.level.toLocaleString('en-US')} ft</b></td><td><FileCitation file={r}/></td>
   </tr>)}</tbody>
  </table>
  <p className="secondary-answer">Walsh Engineering / Fluid Shots appears on all three reports.</p>
 </>
}
function SignOff(){
 return <>
  <p>The Ute 22-31 report lists <b>Jason C.</b> in the sign-off on page 1.</p>
  <dl className="contact-summary">
   <dt>Company</dt><dd>Walsh Engineering / Fluid Shots</dd>
   <dt>Phone and email</dt><dd>Both appear on page 1.</dd>
   <dt>Source</dt><dd><FileCitation file={citedReport}/></dd>
  </dl>
  <p className="secondary-answer">The sign-off gives us someone to ask. It doesn’t say whether he ran the test.</p>
 </>
}

function Draft(){
 const [editing,setEditing]=useState(false)
 const [body,setBody]=useState(draft)
 const changed=body!==draft
 return <>
  <div className="message-draft">
   <div className="draft-header"><Mail aria-hidden="true"/><b>Email draft</b><span>Nothing has been sent.</span></div>
   <dl>
    <dt>To</dt><dd aria-label="Blank recipient"></dd>
    <dt>Subject</dt><dd>{subject}</dd>
   </dl>
   {editing?<textarea autoFocus aria-label="Full draft message" value={body} onChange={e=>setBody(e.target.value)}/>
     :<div className="draft-body">{body.split('\n\n').map((part,i)=><p key={i}>{part}</p>)}</div>}
  </div>
  <div className="chat-note">
   <button className="subtle" onClick={()=>setEditing(!editing)}><Pencil/>{editing?'Preview draft':'Edit draft'}</button>
   {changed&&<button className="subtle" onClick={()=>setBody(draft)}><RotateCcw/>Restore original</button>}
  </div>
 </>
}

function Prompt({text,elapsed}:{text:string;elapsed:number}){
 const chars=Math.min(text.length,Math.floor(elapsed/charMs))
 return <div className="bubble">
  <small>You</small>
  <span className="sr">{text}</span>
  <span className="question-text" aria-hidden="true">{text.slice(0,chars)}{chars<text.length&&<i className="cursor"/>}<span className="untyped">{text.slice(chars)}</span></span>
 </div>
}
function Assistant(){
 return <div className="answer-name"><img src={assets.mark} alt=""/>Assistant</div>
}
// Accelerated replay only. No chat submission or email send action.
const charMs=22, checkMs=1030
export function ChatWalkthrough({topic}:{topic:Turn}){
 const {prompt,name,Answer,tasks}=turns[topic]
 const typing=prompt.length*charMs
 const duration=typing+tasks.length*checkMs
 const [motion,setMotion]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [elapsed,setElapsed]=useState(()=>motion?0:duration)
 const [paused,setPaused]=useState(false)
 const [skip,setSkip]=useState(false)
 const done=elapsed>=duration
 const task=tasks[Math.floor((elapsed-typing)/checkMs)]
 useEffect(()=>{
   const media=matchMedia('(prefers-reduced-motion: reduce)')
   const changed=()=>{setMotion(!media.matches);if(media.matches)setElapsed(duration)}
   media.addEventListener('change',changed)
   return ()=>media.removeEventListener('change',changed)
 },[duration])
 useEffect(()=>{
   if(paused||done)return
   let last=performance.now()
   const tick=window.setInterval(()=>{
     const t=performance.now(),dt=t-last
     last=t
     setElapsed(prev=>Math.min(duration,prev+dt))
   },32)
   return ()=>window.clearInterval(tick)
 },[duration,paused,done])
 return <section className={'chat-show '+topic}>
  <h1 className="sr">{name}</h1>
  <div className="playbar">
   <span>Chat replay</span>
   {done?motion&&<button onClick={()=>{setElapsed(0);setPaused(false);setSkip(false)}}><RotateCcw/>Replay</button>:<>
     <button onClick={()=>setPaused(!paused)}>{paused?<><Play/>Play</>:<><Pause/>Pause</>}</button>
     <button onClick={()=>{setSkip(true);setElapsed(duration)}}><SkipForward/>Show answer</button>
   </>}
  </div>
   <Prompt text={prompt} elapsed={elapsed}/>
   <div className="answer-frame" aria-live="polite" aria-busy={!done}>
    <Assistant/>
    {task&&<div className="steps-live" key={task}><i className={paused?'busy stopped':'busy'}/>{task}</div>}
    <div className={'response '+(!done?'pending':skip?'':'revealed')} inert={!done} aria-hidden={!done}>
     <Answer key={done?'review':'waiting'}/>
    </div>
   </div>
 </section>
}
