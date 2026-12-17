import {assets} from './assets'
import {useState} from 'react'
import {ArrowRight, ArrowLeft, Files, FolderOpen, Search, FileSearch, Repeat2, FileText} from 'lucide-react'
import {Heading} from './Story'

const locations=[
  ['SharePoint','sharepoint'],
  ['Google Drive','google-drive'],
  ['Network drives','net-drive']
] as const
function SourceMarks(){
 return locations.map(([name,icon])=><div key={icon}><img width="32" height="32" src={assets[icon]} alt=""/>{name}</div>)
}
export function SourceLocations(){
  return <div className="locations">
    <SourceMarks/>
    <small>Drive and network access require setup.</small>
  </div>
}
function InventoryIcon({well=false}:{well?:boolean}){
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  {well?<path d="M9 3h6M10 3 5 21m9-18 5 18M3 21h18M8 10h8M7 15h10M9 10l7 5m-1-5-7 5M12 3v18"/>:<>
   <path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Z"/>
   <path d="M9 3v16m6-14v16M3 13c2-3 4-4 6-3s4 5 6 4 4-4 6-4"/>
  </>}
 </svg>
}
// Linked file totals come from the four live well timelines.
const wells=[
 ['Kingsnake 34-6',69],['Ute 22-31',49],
 ['Prairie Falcon 19-1',76],['Prairie Falcon 19-2917',49]
] as const
export function Records(){
 return <section className="scope">
  <Heading>Where would you start looking?</Heading>
  <div className="field-tree">
   <div className="field-origin"><InventoryIcon/><b>Verde Gallup</b><span>4 pads · 4 wells</span></div>
   <div className="field-branches">{wells.map(([label,files])=><div key={label}><InventoryIcon well/><b>{label}</b><span>{files} files</span></div>)}</div>
   <div className="field-total"><Files/><strong>{wells.reduce((sum,[,n])=>sum+n,0)} file links</strong><span>across 30 folders</span></div>
  </div>
  <div className="scenarios">
   <div><span>Across the company</span><p>What if you manage <b>250 fields</b> and <b>2,000+ producing wells</b>?</p></div>
   <div><span>After an acquisition</span><p>What if you inherit records for <b>200+ more wells</b>?</p></div>
  </div>
 </section>
}

const review=[
 {Icon:Search,label:'Try well names',hint:'Names, aliases, IDs'},
 {Icon:FolderOpen,label:'Browse folders',hint:'Find the right path'},
 {Icon:FileText,label:'Open a file',hint:'Check access'},
 {Icon:FileSearch,label:'Read it',hint:'Right well and job?'}
]
export function CurrentProcess(){
 return <section className="today">
  <Heading>One well. Dozens of documents.<br/>Several places to look.</Heading>
  <div className="repo-strip"><SourceMarks/></div>
  <div className="review-flow">
    <ol>{review.map(({Icon,label,hint})=><li key={label}><Icon/><b>{label}</b><span>{hint}</span></li>)}</ol>
    <div className="file-loop"><span>Try the next file</span></div>
  </div>
  <p className="repeat"><Repeat2/>Repeat for every well</p>
 </section>
}

// December 2015 Production Gauging Report, O28:O31 (BOPD), AF28:AF31 (pump hours).
const log=[
  {name:'Prairie Falcon 19-1',oil:[26.88,131.04,2.47,120.12],hours:[12,24,1,24]},
  {name:'Kingsnake 34-6',oil:[10.40,10.40,8.32,12.48],hours:[24,24,24,24]},
  {name:'Ute 22-31',oil:[3.78,2.94,3.78,4.62],hours:[24,24,24,24]}
]
const summary=log.map(({name,oil})=>{
 const first=(oil[0]+oil[1])/2,last=(oil[2]+oil[3])/2
 return {name,first,last,delta:Math.round((last/first-1)*100)}
})
function RateChart(){
 return <div className="change-chart">
  <div className="rates"><span>Oil, BOPD</span><span>Dec 17–18</span><span>Dec 19–20</span><span>Pump hours · Dec 19</span></div>
  {summary.map(({name,first,last},index)=><div className="rates" key={name}>
    <b>{name}</b><span>{first.toFixed(2)}</span><span>{last.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}</span>
    <strong className={index?'flat':'fall'}>{log[index].hours[2]} h</strong>
   </div>)}
 </div>
}
export function Production(){
 const [open,setOpen]=useState(false)
 return <section className="production">
  <Heading>{open?'What changed on December 19?':'Oil production fell at Prairie Falcon 19-1.'}</Heading>
  <div className="prod-layout">
   <div className="metric"><b>Prairie Falcon 19-1</b>
     <strong>{open?log[0].hours[2]+' hour':'−'+Math.abs(summary[0].delta)+'%'}</strong>
     <p>{open?'of pump runtime on December 19':'Pump runtime at both nearby wells held steady at 24 hours a day.'}</p>
   </div>
   {open?<div className="change-chart daily">
     <div className="rates"><span>December</span><span>Oil, BOPD</span><span>Pump hours</span></div>
     {log[0].oil.map((value,i)=><div key={i} className={'rates'+(i===2?' event':'')}><b>Dec {17+i}</b><span>{value.toFixed(2)}</span><span>{log[0].hours[i]}</span></div>)}
     <p>Operator’s note, Dec 19 &nbsp; “PU down freeze at joe regulator…”</p>
   </div>:<RateChart/>}
  </div>
  <div className="foot-action">
   <button className="subtle" onClick={()=>setOpen(!open)}>{open?<><ArrowLeft/> Compare wells</>:<>Check the daily log <ArrowRight/></>}</button>
  </div>
 </section>
}
