import {assets} from './assets'
import {useState} from 'react'
import {Activity, Database, FolderSync, Sparkles, TableProperties} from 'lucide-react'
import './detail-map.css'

const services = {
  source: {
    title: 'Source files',
    locations: [['sharepoint', 'SharePoint'], ['google-drive', 'Google Drive'], ['net-drive', 'Network drives']],
    detail: 'The crawler reads approved SharePoint libraries. Google Drive and network shares require a connector or an approved import. Original files stay at the source.'
  },
  crawler: {
    title: 'Crawler app', icon: FolderSync, label: 'Extract, classify, index',
    detail: 'The crawler tracks revisions, extracts text and tables, and links files to wells. It can read scanned pages with OCR and index LAS and SEG-Y headers. It flags processing gaps for review.'
  },
  lakebase: {
    title: 'Lakebase Postgres', icon: Database, label: 'Operational database', second: 'Vector database',
    detail: 'Lakebase stores the well inventory, document revisions, chats and citations in Postgres. Its vector index helps the agent find relevant passages even when the wording differs.'
  },
  web: {
    title: 'Workspace app', label: 'Web UI and AI agent',
    detail: 'The backend checks identity, well access and source permissions before the agent uses evidence. The agent connects records and production by well ID and cites the source page or SQL query.'
  },
  channels: {
    title: 'Engineer',
    locations: [['web-ui', 'Web UI'], ['outlook-mono', 'Outlook'], ['teams', 'Teams']],
    detail: 'Engineers can open a well, review its timeline and ask questions in Chat. Outlook verifies the sender before answering. Confirm the channels available for each pilot.'
  },
  gateway: {
    title: 'Unity Gateway', icon: Sparkles, label: 'Shared model access',
    detail: 'Both apps use Unity Gateway. The crawler uses models to read scans and create search vectors. The workspace agent uses models to interpret questions and check answers against the evidence.'
  },
  production: {
    title: 'Production data', icon: TableProperties, label: 'Delta Lake tables', second: 'under Unity Catalog',
    detail: 'Unity Catalog governs access to the Delta Lake tables. The workspace reads volumes and run hours through Databricks SQL, matching well IDs, dates and units across wells.'
  },
  traces: {
    title: 'MLflow', icon: Activity, label: 'Agent traces',
    detail: 'MLflow records the agent’s model calls and tool activity for review. The team can investigate how an answer was produced or where a request failed.'
  }
} as const

type Unit = keyof typeof services
// The wide and narrow paths terminate on the corresponding grid lines in detail-map.css.
const connections: [Unit, Unit, string, string][] = [
  ['source', 'crawler', 'M128 192 H180', 'M96 46 V75'],
  ['crawler', 'lakebase', 'M350 192 H392', 'M96 155 V181'],
  ['lakebase', 'web', 'M608 192 H650', 'M96 281 V307'],
  ['web', 'channels', 'M820 192 H872', 'M96 387 V430'],
  ['crawler', 'gateway', 'M265 132 V80 Q265 62 283 62 H392', 'M180 100 H220'],
  ['web', 'gateway', 'M735 132 V80 Q735 62 717 62 H608', 'M163 307 Q163 294 177 294 H187 Q196 294 196 285 V139 Q196 130 205 130 H220'],
  ['production', 'web', 'M392 330 H611 Q629 330 629 312 V241 Q629 228 642 228 H650', 'M220 230 H213 Q205 230 205 238 V323 Q205 331 197 331 H180'],
  ['web', 'traces', 'M735 252 V280', 'M180 365 H220']
]

function Connections({active, narrow = false}: {active:Unit, narrow?:boolean}) {
  const tip = narrow ? 'narrow-tip' : 'wide-tip'
  return <svg className={narrow ? 'map-lines narrow' : 'map-lines wide'} aria-hidden="true"
      viewBox={narrow ? '0 0 400 476' : '0 0 1000 400'} preserveAspectRatio="none">
    <defs>
      <marker id={tip} viewBox="0 0 10 10" markerWidth="6" markerHeight="6"
          orient="auto-start-reverse" refX="9" refY="5">
        <path d="M0 0 10 5 0 10 2.4 5Z" fill="context-stroke"/>
      </marker>
    </defs>
    {connections.map(([from,to,wide,small])=>
      <path key={from+to} d={narrow ? small : wide}
        className={from === active || to === active ? 'lit' : undefined}
        strokeDasharray={to === 'traces' ? '4 4' : undefined}
        markerEnd={`url(#${tip})`} markerStart={to === 'channels' ? `url(#${tip})` : undefined}/>
    )}
  </svg>
}

export function DetailMap() {
  const [selected,setSelected] = useState<Unit>('lakebase')
  const current = services[selected]
  function item(id: Unit) {
    const unit = services[id]
    const outside = 'locations' in unit
    return <button type="button" className={`unit unit-${id}${outside ? ' endpoint' : ''}`}
        onClick={()=>setSelected(id)} aria-pressed={id===selected} aria-controls="unit-detail">
      {outside ? <>
        <b>{unit.title}</b>
        <span className="map-locations">
          {unit.locations.map(([icon,label])=>
            <span key={icon}><img alt="" src={assets[icon]}/>{label}</span>
          )}
        </span>
      </> : <>
        {'icon' in unit ? <unit.icon aria-hidden="true"/> : <img alt="" src={assets.mark}/>}
        <span><b>{unit.title}</b>
          <small>{unit.label}{'second' in unit && <><br/>{unit.second}</>}</small>
          {id==='production' && <small className="sql-mobile">Databricks SQL</small>}
        </span>
      </>}
    </button>
  }

  return <div className="detail-map">
    <h2>Well Evidence on <img src={assets.databricks} alt="Databricks"/></h2>
    <div className="topology" role="group" aria-describedby="map-summary">
      <span className="sr" id="map-summary">The crawler indexes files in Lakebase. The workspace uses Lakebase and reads production tables through Databricks SQL to answer engineers. Both apps use Unity Gateway. MLflow records agent traces.</span>
      <div className="fabric" aria-hidden="true"/>
      <Connections active={selected}/>
      <Connections active={selected} narrow/>
      {item('source')}{item('crawler')}{item('lakebase')}{item('web')}{item('channels')}
      {item('gateway')}{item('production')}{item('traces')}
      <span className="sql-label" aria-hidden="true">Databricks SQL</span>
    </div>
    <div className="unit-detail" id="unit-detail" aria-live="polite" aria-atomic="true">
      <b>{current.title}</b><p>{current.detail}</p>
    </div>
  </div>
}
