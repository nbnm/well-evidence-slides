import {assets} from './assets'
import {ArrowRight, Database, ScanText, FileSearch, Network, History, AudioLines, Expand, Users, CalendarCheck, CheckCircle2} from 'lucide-react'
import {Records,Production,SourceLocations,CurrentProcess} from './Investigation'
import {ChatWalkthrough} from './ChatWalkthrough'

export const chapters = [
  ['main','Well Evidence Workspace'],
  ['records','The field review'],
  ['today','How engineers search today'],
  ['inventory','Kingsnake 34-6 · Evidence timeline'],
  ['kingsnake-tests','Chat · Find Kingsnake’s tests'],
  ['four-wells','Chat · Compare Verde Gallup wells'],
  ['test-reports','Chat · Verify the measurements'],
  ['contacts','Chat · Find a contact'],
  ['draft','Chat · Review the draft'],
  ['architecture','Inside Databricks'],
  ['features','Key features'],
  ['engagement','A two-month pilot'],
  ['pilot','Agree on the pilot']
] as const
export const appendix = ['production','Q&A · Production example'] as const
export type Topic = typeof chapters[number][0] | typeof appendix[0]
export interface ImageInfo {src:string;alt:string}
type Zoom = (image:ImageInfo)=>void
export function Powered(){
  return <div className="powered">Powered by <img src={assets.databricks} alt="Databricks"/></div>
}
export function Heading({children}:{children:React.ReactNode}){
  return <h1>{children}</h1>
}
function Inventory({zoom}:{zoom:Zoom}){
 const src=assets.timeline
 const alt='Kingsnake 34-6 evidence timeline with 69 linked files. Operations program, trajectory plan, unclassified document, directional survey and cementing report.'
 return <section className="timeline">
  <Heading>Where are the performance tests for Kingsnake 34-6?</Heading>
  <button type="button" className="timeline-view" aria-label="Enlarge Kingsnake evidence timeline" onClick={()=>zoom({src,alt})}>
    <img src={src} alt={alt}/><span className="enlarge-time"><Expand/></span>
  </button>
 </section>
}
function Architecture({details}:{details:()=>void}){
 return <section className="architecture">
   <Heading>One well ID connects documents and production.</Heading>
   <div className="flow" role="group" aria-label="Approved sources feed the index. In Databricks, Well Evidence connects indexed documents to daily production. Channels shown include Web UI, Outlook and Teams.">
     <SourceLocations/>
     <span className="wire inbound"/>
     <div className="platform">
       <Powered/>
       <div className="engine">
         <div className="sources">
           <div><h2><FileSearch/>Document index</h2><p>Classify files by well and type in Lakebase.</p></div>
           <div><h2><Database/>Daily production</h2><p>Read volumes and run hours via Databricks SQL.</p></div>
         </div>
         <div className="merge"><span className="wire"/></div>
         <div className="agent"><img src={assets.mark} alt=""/><h2>Well Evidence</h2><p>The AI agent checks access and cites the evidence.</p></div>
       </div>
     </div>
     <span className="wire"/>
     <div className="channels">
       <a href="#inventory"><img src={assets['web-ui']} alt=""/>Web UI</a>
       <div><img src={assets['outlook-mono']} alt=""/>Outlook</div>
       <div><img src={assets.teams} alt=""/>Teams</div>
     </div>
   </div>
   <div className="arch-note"><p>Production data must be available in Databricks with matching well IDs.</p>
   <button className="subtle" onClick={details}>Technical details <ArrowRight/></button></div>
 </section>
}
function Features({details}:{details:()=>void}){
 const items=[
  {icon:Database,name:'Vector search',text:'A vector database finds related passages even when the wording differs.'},
  {icon:Network, name:'Records by asset',text:'Find documents by well, pad, field or document type.'},
  {icon:History,name:'Well timeline',text:'Trace completions, pump changes and workovers to the source.'},
  {icon:ScanText,name:'Searchable scans',text:'OCR finds text in scanned PDFs, photographed pages and site photos.'},
  {icon:AudioLines,name:'LAS and SEG-Y',text:'Look up log curves, units and seismic line IDs from file headers.'}
 ]
 return <section className="features">
  <Heading>An AI agent that knows your wells.</Heading>
  <p className="intro">Compare wells, check the original reports and draft a follow-up.</p>
  <div className="feature-rows">{items.map(({icon:Icon,name,text})=><div key={name}><Icon aria-hidden="true"/><b>{name}</b><p>{text}</p></div>)}</div>
  <button className="subtle" onClick={details}>Technical details <ArrowRight/></button>
 </section>
}
const plan=[
 ['Choose one geography','Agree on sources and access',1,1],
 ['Process the files','Extract, classify and link to wells',2,4],
 ['Enable the workspace','Open the first wells to engineers',3,5],
 ['Review and refine','Check answers against the records',4,7],
 ['Decide on rollout','Review gaps and sign off',8,8]
] as const
function Engagement(){
 return <section className="rollout">
   <Heading>One geography. A two-month pilot.</Heading>
   <div className="gantt" role="table" aria-label="Proposed eight-week pilot">
     <div role="row" className="week-top"><b role="columnheader">Week</b>{Array.from({length:8},(_,i)=><span role="columnheader" key={i}>{i+1}</span>)}</div>
     {plan.map(([name,detail,start,end],i)=><div className="activity" role="row" key={name}>
      <div role="rowheader"><b>{name}</b><small>{detail}</small></div>
      <div className="tracks" role="cell" aria-label={start===end?'Week '+start:'Weeks '+start+' to '+end}>
        <i style={{gridColumn:start+' / '+(end+1),animationDelay:(.1+i*.12)+'s'}}/>
      </div>
     </div>)}
   </div>
   <p>Week four target · Engineers review their own records and flag gaps for T1A.</p>
 </section>
}
function Pilot(){
 return <section className="pilot action">
   <Heading>How do we start?</Heading>
   <div className="pilot-steps">
     <div><Users/><h2>Invite the right people</h2><p>Bring a reservoir engineer and the owners of the documents and production data.</p></div>
     <div><CheckCircle2/><h2>Agree on success</h2><p>Match production figures, verify citations and flag a known gap.</p></div>
     <div><CalendarCheck/><h2>Set a decision date</h2><p>Name the reviewer and decide when to assess a wider rollout.</p></div>
   </div>
   <p className="action-note">Which geography should we start with?</p>
 </section>
}
export function Story({topic,zoom,details}:{topic:Topic;zoom:Zoom;details:()=>void}){
 switch(topic){
  case 'records':return <Records/>
  case 'today':return <CurrentProcess/>
  case 'production':return <Production/>
  case 'inventory':return <Inventory zoom={zoom}/>
  case 'kingsnake-tests':case 'four-wells':case 'test-reports':case 'contacts':case 'draft':
   return <ChatWalkthrough topic={topic}/>
  case 'architecture':return <Architecture details={details}/>
  case 'features':return <Features details={details}/>
  case 'engagement':return <Engagement/>
  case 'pilot':return <Pilot/>
  default:return null
 }
}
