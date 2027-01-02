"use client"
import {useEffect,useRef,useState} from "react"
import dynamic from "next/dynamic"
import ForecastExample from "../ForecastExample"
import {local,kinds,workFor} from "./work"
import {delay} from "./model"
import {compareJit} from "./efficiency"
import CrewInfo from "./CrewInfo"
import {createPortal} from "react-dom"
import {usePhoneWindow} from "./usePhoneWindow"
import Mobile,{type VesselReport} from "./Mobile"
import Schedule from "./Schedule"
import {base} from "../../path"
import {Change,Point,events,proposal,scenarios,date,hour,names as scenarioNames} from "./model"
import {useFleet,interpolate,labels as feeds,keys} from "./useFleet"
import {SeaCard,useSeaProbe} from "./SeaCard"
import {same,step,passage} from "./marine"
import "./demo.css"

const VoyageChart=dynamic(()=>import("./VoyageChart"),{ssr:false,loading:()=><div className="voyage-trend">운항 추이 불러오는 중…</div>})
const colors=["#ce3029","#d96910","#168578","#475569","#9ca3af"]
const congestionColor={원활:"#117565",보통:"#996000",혼잡:"#bc392b"}
const modes=["운항 현황","연료 상태","탄소배출 상태"]
const levels=["즉각 확인","사전 대응","개선 기회","정상","판단 불가"]
const line=(a:Point[])=>a.map(p=>p.join(",")).join(" ")
const coord=(p:Point)=>"translate("+p.join(" ")+")"
const home:Point=[688,519]
type Stage="info"|"compare"|"kept"|"waiting"|"approved"|"review"
type WindowState={id:number;left:number;top:number}
export default function Test(){
  const [index,pick]=useState(-1),[run,reset]=useState(0)
  useEffect(()=>{
    function restore(){
      const i=window.history.state?.fleetScenario
      const next=Number.isInteger(i)&&scenarios[i]?i:-1
      if(next<0&&document.fullscreenElement)void document.exitFullscreen()
      pick(next)
    }
    restore()
    window.addEventListener("popstate",restore)
    return ()=>window.removeEventListener("popstate",restore)
  },[])
  function launch(i:number){
    window.history.pushState({fleetScenario:i},"")
    pick(i)
  }
  if(index>=0)return <Fleet key={run} index={index} restart={()=>reset(run+1)} exit={()=>window.history.back()}/>
  return <div className="scenario-list">
    <h2>관제 시나리오</h2><p>모의 선박 6척으로 관제 업무를 체험해 보세요. 시나리오마다 한 가지 상황에 집중할 수 있습니다.</p>
    {scenarios.map(({title,task,id},i)=><button key={title} onClick={()=>launch(i)}>
      <span>0{i+1}</span><strong>{title}</strong><span>{id<0?"전체 선대":scenarioNames[id]}</span><span>{task}</span><b>데모 실행 ↗</b>
    </button>)}
  </div>
}
function Fleet({index,restart,exit}:{index:number;restart:()=>void;exit:()=>void}){
  const scene=scenarios[index],target=scene.id,jit=!!scene.efficiency
  const [intro,guide]=useState(true),[schedule,calendar]=useState<number|null>(null)
  const [selectedReport,selectReport]=useState<number>()
  const [readReports,markRead]=useState<number[]>([])
  const [manualDone,complete]=useState<string[]>([])
  const [reports,setReports]=useState<(VesselReport & {utc:string})[]>([])
  const done=[...manualDone,...reports.flatMap(r=>r.job?[r.job]:[])]
  const [time,tick]=useState(jit?-153:0),[speed,setSpeed]=useState(1),[paused,pause]=useState(false)
  const [size,resize]=useState([1280,800]),[center,pan]=useState<Point>(home),[zoom,scale]=useState(1)
  const [w,h]=size,small=w<=900,ratio=Math.min(w/1100,h/710)*zoom
  const sea=useSeaProbe()
  const drag=useRef<{x:number;y:number;origin:Point;moved:boolean}|null>(null)
  const [panelsHidden,setPanelsHidden]=useState(false)
  const [collapsed,setCollapsed]=useState(false)
  const [located,markLocation]=useState({id:-1,seq:0})
  const [wins,setWins]=useState<WindowState[]>([]),[hover,highlight]=useState(-1)
  const [mode,setMode]=useState([true,true,true]),[query,search]=useState("")
  const [weather,setWeather]=useState(true),[traffic,setTraffic]=useState(true),[layers,setLayers]=useState(false)
  const [showRoutes,setShowRoutes]=useState(true)
  const [routes,show]=useState([true,target===1,false])
  const [approved,apply]=useState<Change>()
  const {phone,setPhone,host,dock}=usePhoneWindow()
  const [kept,keepPlan]=useState(false)
  const [confirming,confirmPlan]=useState(false)
  const [requestedAt,setRequestedAt]=useState<number>()
  const [reason,setReason]=useState("")
  const hold=jit&&!approved&&!kept
  const running=!confirming&&!paused&&!intro&&schedule===null
  const {snapshot,errors,offline,syncing,retry}=useFleet(time,jit?5:target,approved,running,speed)
  const [stages,update]=useState<Record<number,Stage>>({})
  const [options,choose]=useState<Record<number,number>>({})
  const [seen,read]=useState(false),[queue,openQueue]=useState(true),[tab,filter]=useState(0)
  const [limit,warn]=useState(false)
  const [full,fullscreen]=useState(false)
  useEffect(()=>{
    const measure=()=>{resize([innerWidth,innerHeight]);fullscreen(!!document.fullscreenElement)}
    measure();window.addEventListener("resize",measure);document.addEventListener("fullscreenchange",measure)
    return ()=>{window.removeEventListener("resize",measure);document.removeEventListener("fullscreenchange",measure)}
  },[])
  useEffect(()=>{
    if(!running||syncing||errors.length)return
    const timer=setInterval(()=>tick(t=>Math.min(hold?-150:900,t+.1*speed)),100)
    return ()=>clearInterval(timer)
  },[running,hold,speed,syncing,errors.length])
  const [introDelayDone,setIntroDelayDone]=useState(false)
  useEffect(()=>{
    const timer=setTimeout(()=>setIntroDelayDone(true),450)
    return ()=>clearTimeout(timer)
  },[])
  const failed=sea.mapState==="error"||errors.includes("initial")
  if(!snapshot||(intro&&(failed||syncing||sea.mapState!=="ready"||!introDelayDone))){
    return <div className="sim sim-loading">
      {failed?<div role="alert">
        <p>{sea.mapState==="error"?"지도를":"관제 데이터를"} 불러오지 못했습니다.</p>
        <button onClick={exit}>목록</button>{" "}<button className="primary" onClick={restart}>다시 시도</button>
      </div>:<div role="status"><span aria-hidden="true"/>지도와 선박 정보를 불러오고 있어요</div>}
    </div>
  }
  const startGuide=intro&&<div className="sim-guide"><div role="dialog" aria-modal="true" aria-label={scene.title}>
    <small>DEMO　0{index+1}　/　{target<0?"전체 선대":scenarioNames[target]}</small>
    <h2>{scene.title}</h2><p>{scene.task}</p>
    <p>시연용 모의 데이터이며 실제 선박에 전송되지 않습니다.</p>
    <button onClick={exit}>목록</button>{" "}
    <button autoFocus className="primary" onClick={()=>{guide(false);if(small)openQueue(target>=0)}}>데모 시작 →</button>
  </div></div>
  const {names,plans,trips,changes,schedules}=snapshot.plans.data
  const notice=snapshot.ports.data.find(p=>p.opportunity)?.opportunity
  const analysis=notice?compareJit(notice):null
  const ready=!jit||!!analysis
  const eventFor=(i:number)=>jit&&i===3?["운항 효율 개선 기회","부산항 18:00 접안 · 외항 17:00 선식 공급","모의 터미널 회신 · 접안 18:00 확정 (부산 현지)"]:events[i]
  const ships=interpolate(snapshot.positions,time)
  const ports:Record<string,Point>=Object.fromEntries(snapshot.ports.data.map(r=>[r.name,r.point]))
  const congestion=Object.fromEntries(snapshot.ports.data.map(r=>[r.name,r.status]))
  const {zones,observations}=snapshot.weather.data
  const missing=errors.includes("weather")
  const alerts=missing?[]:zones.filter(z=>hour(time)<z.end)
  const cell=weather&&!intro?sea.pick:undefined
  const id=wins.at(-1)?.id??target
  const alternatives=ships.map((v,i)=>{
    if(jit)return null
    if(changes[i])return changes[i].route.slice(-4)
    if(!ready||i!==target||i===4||v.arrived||options[i]===0)return null
    return proposal(i,v.history,options[i]??1).slice(-4)
  })
  const abnormal=(i:number)=>reports.some(r=>r.id===i&&r.urgent)
  const received=reports.map((r,i)=>({...r,key:reports.length-i}))
  const inbox=received.filter(r=>tab===0||(tab===1?!readReports.includes(r.key):readReports.includes(r.key)))
  const level=(i:number)=>abnormal(i)?0:i!==target||!ready?3:jit?2:i===0||i===4?0:1
  const color=(i:number)=>colors[level(i)]
  // Layer session receipts over equipment samples so polling cannot erase a delivery.
  const equipment=snapshot.equipment.data.map((eq,i)=>{
    const added=reports.reduce((sum,r)=>r.id===i?sum+(r.added??0):sum,0)
    return {...eq,fuel:+(eq.fuel+added).toFixed(2),reserve:+(eq.reserve+added).toFixed(2)}
  })
  const reserve=(i:number)=>equipment[i].reserve
  const fuel=(i:number)=>equipment[i].fuel
  function receive(report:VesselReport){
    const {id,added}=report
    if(added!==undefined){
      if(!Number.isFinite(added)||added<=0||fuel(id)+added>1000)return "급유량과 탱크 용량(1,000 MT)을 확인하세요"
      const job=workFor(schedules[id],trips[id][3],delay(changes[id]),done).find(j=>j.kind==="급유"&&!j.complete)
      if(!report.job&&job)report={...report,job:job.key}
      if(reports.some(r=>r.id===id&&r.added===added&&r.details.find(d=>d.includes("시각 (UTC)"))===report.details.find(d=>d.includes("시각 (UTC)"))))return "이미 접수한 급유 보고입니다"
    }
    if(report.job&&done.includes(report.job))return "이미 완료된 작업입니다"
    setReports(old=>[{...report,utc:date(hour(time))},...old])
    if(report.inspection&&id===4&&stages[id]==="review")update(old=>({...old,[id]:"info"}))
    filter(0);openQueue(true)
    return ""
  }
  const inspected=reports.some(r=>r.id===4&&r.inspection)
  const carbon=(i:number)=>snapshot.equipment.data[i].carbon
  const velocity=(i:number)=>ships[i].arrived?0:ships[i].speed
  function status(i:number){
    if(abnormal(i))return "이상 보고 · 확인 필요"
    if(i===4&&inspected)return "점검 회신 접수 · 후속 확인 필요"
    if(i!==target||!ready)return ships[i].arrived?"입항 완료":"정상 운항"
    if(jit&&changes[i]&&ships[i].arrived)return "외항 도착 · 접안 일정 확인"
    if(jit&&changes[i])return "감속 적용 · 예상 절감 $10,800"
    if(changes[i])return "v2 적용 · 후속 확인"
    if(stages[i]==="kept")return "현재 계획 유지 · 후속 확인"
    if(stages[i]==="waiting")return "선박 응답 대기"
    if(stages[i]==="approved")return "수신 확인 · 승인 대기"
    if(stages[i]==="review")return i===4?"점검 결과 대기":"재검토 요청"
    return eventFor(i)[0]
  }
  function locateShip(i:number,left:number,width:number){
    const [x,y]=ships[i].p
    const level=Math.max(2.5,zoom)
    const pixels=Math.min(w/1100,h/710)*level
    const targetX=small?w/2:left>w-left-width?left*.55:(left+width+w)/2
    pan([x+(w/2-targetX)/pixels,y+(small?h*.23:0)/pixels])
    scale(level)
    markLocation(prev=>({id:i,seq:prev.seq+1}))
  }
  function fit(i:number){
    const [x,y]=ships[i].p
    pan([x+(small?0:155),y+(small?330:0)])
    scale(small?1.45:1.14)
  }
  function position(n:number):Point{
    return [Math.max(10,w-620-(n%3)*38),Math.min(h-180,98+n*56)]
  }
  function focus(i:number,locate=false){
    sea.clear()
    setPanelsHidden(false)
    const existing=wins.find(a=>a.id===i)
    if(!existing&&wins.length>=5){warn(true);search("");fit(i);return}
    const [left,top]=position(wins.length)
    setWins([...wins.filter(a=>a.id!==i),existing??{id:i,left,top}])
    if(locate||small)fit(i)
    if(ready&&i===target){read(true);if(!stages[i])update(old=>({...old,[i]:"info"}))}
    search("");setLayers(false);warn(false)
    if(small)openQueue(false)
  }
  const matches=[...names,...Object.keys(ports)].filter(n=>n.toLowerCase().includes(query.trim().toLowerCase()))
  function find(name:string){
    if(ports[name]){setTraffic(true);pan(ports[name]);scale(2);search("")}
    else if(name)focus(names.indexOf(name),true)
  }
  const zoomBy=(factor:number)=>scale(v=>Math.max(.3,Math.min(5,v*factor)))

  const offsetX=w/2-center[0]*ratio,offsetY=h/2-center[1]*ratio
  const visiblePorts=traffic&&(!small||zoom>1.8)?Object.entries(ports):[]
  const labels:Point[]=[]
  const labelWidth=small?101:112,labelHeight=24+15*mode.filter(Boolean).length
  const markers=ships.map(({p})=>[offsetX+p[0]*ratio,offsetY+p[1]*ratio])
  for(const [x,y] of markers){
    const slots=[0,-1,1,-2,2,-3,3].flatMap(n=>[20,-labelWidth-20].map(dx=>[x+dx,y-labelHeight/2+n*(labelHeight+5)] as Point))
    const place=slots.find(([a,b])=>a>3&&a+labelWidth<w-3&&b>80&&b+labelHeight<h-85
      &&!markers.some(([mx,my])=>mx>a-15&&mx<a+labelWidth+15&&my>b-14&&my<b+labelHeight+14)
      &&!visiblePorts.some(([,p])=>{
        const px=offsetX+p[0]*ratio,py=offsetY+p[1]*ratio
        return a<px+110&&a+labelWidth>px-8&&b<py+16&&b+labelHeight>py-16
      })
      &&!labels.some(([lx,ly])=>Math.abs(a-lx)<labelWidth+4&&Math.abs(b-ly)<labelHeight+4))
    labels.push(place||slots[x>w/2?1:0])
  }
  function windowCard(win:WindowState){
    const id=win.id,ship=ships[id],incident=ready&&id===target,change=changes[id]
    const stage=stages[id]||"info",option=options[id]??1
    const preview=incident&&!change&&id!==4&&!ship.arrived?jit?plans[id]:proposal(id,ship.history,option):null
    const receipts=received.filter(r=>r.id===id)
    const active=wins.at(-1)?.id===id
    if(small&&!active)return null
    function next(state:Stage){
      if(state==="compare"){setWins(old=>old.map(a=>a.id===id?{...a,left:Math.max(12,w-730),top:94}:a));setShowRoutes(true);show([true,true,!jit]);fit(id)}
      update(old=>({...old,[id]:state}))
    }
    const [from,to,out,eta]=trips[id]
    const efficiency=jit&&id===3
    const jobs=workFor(schedules[id],eta,delay(change),done).filter(j=>!j.complete)
    const extra=[0,4,10][option]
    const methods=efficiency?["기존 18 kn","감속 15 kn","추가 감속 14 kn"]:["기존 계획",id===0?"감속 운항":id===3?"입항 조정":"우회 운항",id===0?"추가 감속":"장거리 우회"]
    const conflicts=workFor(schedules[id],eta,extra,done).filter(j=>j.conflict)
    const width=stage==="compare"?454:316
    const left=Math.max(4,Math.min(win.left,w-width-12)),top=Math.max(4,Math.min(win.top,h-235))
    return <aside key={id} aria-label={names[id]+" 선박 정보"} className={"sim-hud panel"+(active?" current":"")}
      style={{left,top,width,maxHeight:h-top-92,borderTopColor:color(id)}}
      onPointerDown={()=>{if(!active)focus(id)}} onMouseEnter={()=>highlight(id)} onMouseLeave={()=>highlight(-1)}>
      <div className="ship-title" onPointerDown={e=>{
        if(small||(e.target as Element).closest("button"))return
        const x=e.clientX-left,y=e.clientY-top,el=e.currentTarget
        el.setPointerCapture(e.pointerId)
        el.onpointermove=ev=>setWins(old=>old.map(a=>a.id===id?{...a,left:ev.clientX-x,top:ev.clientY-y}:a))
        el.onlostpointercapture=()=>{el.onpointermove=null}
      }}>
        <b style={{color:color(id)}}>{names[id]}</b>
        <button onClick={()=>locateShip(id,left,width)}>위치 찾기</button>
        <button aria-label={names[id]+" 닫기"} onClick={()=>{setWins(wins.filter(a=>a.id!==id));warn(false);highlight(-1)}}>×</button>
      </div>
      <strong>{status(id)} · {trips[id][0]} → {trips[id][1]}</strong>
      <div className="sim-metrics">{[["최근 위치",snapshot.positions.utc.slice(-5)+" UTC"],["연료 잔량",fuel(id)+" MT"],["운항 속도",velocity(id)+" kn"]].map(([a,b])=><div key={a}>{a}<strong>{b}</strong></div>)}</div>
      {receipts.length>0&&<div className="received-reports">
        <strong>선박 모바일 수신</strong>
        {receipts.map(r=><details key={r.key} open={selectedReport===r.key}>
          <summary>{r.title} · {r.utc} UTC</summary>
          {r.details.map((value,n)=><div key={n}>{value}</div>)}
        </details>)}
      </div>}
      {incident&&<div className="sim-strip">{eventFor(id)[2]}</div>}
      {(stage==="info"||stage==="kept")&&<>
        <div className="ship-trip">
          <div>{from} 출항 {local(out,from)} → {to} {efficiency?"외항 ":""}{ship.arrived?"도착":"예정"} {local(eta+delay(change),to)} · 현지</div>
          <div>{efficiency?"접안":"도착"} 예상 잔량 {reserve(id)} MT · 누적 CO₂ {carbon(id)} t 추정</div>
        </div>
        <details className="ship-fold ship-trip">
          <summary>작업 일정 <span>{jobs.length}건</span>{jobs.some(j=>j.conflict)&&<b>재확인 필요</b>}</summary>
          <div className="job-summary">{kinds.map(k=><span key={k}>{k} <b>{jobs.some(j=>j.kind===k)?"있음":"없음"}</b></span>)}</div>
          <button onClick={()=>calendar(id)}>상세 일정 보기 ›</button>
        </details>
        <details className="ship-fold" open>
          <summary>운항 데이터 추이</summary>
          <VoyageChart sample={snapshot.equipment.data[id]} positions={snapshot.positions.data[id]} positionTime={snapshot.positions.time} arrived={ship.arrived} delayed={errors}/>
        </details>
        <details className="ship-fold">
          <summary>긴급 연락처</summary>
          <CrewInfo vessel={names[id]} id={id}/>
        </details>
        {incident&&analysis&&!abnormal(id)&&<div className="jit-summary"><strong>{change?"15 kn 적용 · 대기 2시간":kept?"현재 유지 · 대기 6시간":"예상 대기 6시간 · 18 → 15 kn"}</strong>
          <p>외항 도착 {change?"16:00":"12:00"} · 접안 18:00</p>
          {!kept&&<p>예상 절감 18 MT · {analysis.options[1].cost} · CO₂ 56.1 t</p>}
          <small>모의 분석 기준 360 NM · $600/MT · 대기 소비 포함</small></div>}
        {weather&&alerts.filter(z=>passage(z,ship,hour(time))!==undefined).map(z=>
          <button key={z.x} onClick={()=>sea.select(z)}>동중국해 · 기상 {z.label} 예보 상세　›</button>)}
        {id===2&&incident&&(missing?<p>기상 자료 수신 지연 · 판단 보류</p>:alerts[0]?<ForecastExample forecasts={alerts[0].forecasts}/>:<p>예보 유효 시간 종료</p>)}
        {incident&&!analysis&&<p>{eventFor(id)[1]}{!jit&&" · 12:00 UTC 발생"}</p>}
        {id===1&&incident&&<p>허용 범위 밖 항적을 빨간색으로 표시했습니다. 원래 항로와 우회안을 비교하세요.</p>}
        {id===0&&incident&&<p>기준 소비량 400 MT · 예상 소비량 {change?(change.option===1?440:420):480} MT</p>}
        {change&&<p>{efficiency?"감속 적용 후에도 선식과 접안 예약은 유지됩니다.":"승인된 계획으로 이동 중입니다. 다음 보고에서 해소 여부를 확인하세요."}</p>}
        {stage==="kept"&&<p role="status">기존 항로와 일정을 유지합니다. 알림은 후속 확인을 위해 남겨둡니다.</p>}
        {preview&&!(jit&&(kept||abnormal(id)))&&<button className="primary" onClick={()=>next("compare")}>AI 대응안 비교 →</button>}
        {id===4&&incident&&!inspected&&<button onClick={()=>{setRequestedAt(hour(time));next("review");setPhone(id)}}>점검 결과 요청</button>}
        {!incident&&!abnormal(id)&&<p>현재 미해결 사건이 없습니다.</p>}
      </>}
      {["compare","waiting","approved"].includes(stage)&&jobs.length>0&&<button className="job-warning" onClick={()=>calendar(id)}>
        {to} {local(eta+extra,to)} 입항 예상 · {conflicts.length?conflicts.map(j=>j.kind).join(", ")+" 충돌 예상":"작업 충돌 없음"}　›
      </button>}
      {stage==="compare"&&<>
        <h3>AI 대응안 비교 · 모의 분석</h3>
        <table><thead><tr><th>비교 항목</th>{["현재 유지",jit?"B 추천":"대안 B",jit?"C 제한":"대안 C"].map((label,v)=><th key={v}><button disabled={!!analysis&&!analysis.options[v].eligible} aria-pressed={option===v} onClick={()=>choose({...options,[id]:v})}>{option===v?"●":"○"} {label}</button></th>)}</tr></thead>
        <tbody>{(analysis?.rows??[["운항 방법",...methods],["연료 소비",...(id===0?["480 t","440 t","420 t"]:["120 t","128 t","142 t"])],["탄소배출",...(id===0?["1495 t","1370 t","1308 t"]:["374 t","399 t","442 t"])],["도착 영향","기준","+4시간","+10시간"]]).map(r=><tr key={r[0]}>{r.map((value,i)=><td key={i} className={i===option+1?"picked":""}>{value}</td>)}</tr>)}</tbody></table>
        {analysis&&<p className="jit-summary">접안 18:00 유지 · B는 선식 공급까지 1시간 여유가 있습니다. C는 17:43 도착으로 선식 공급이 불가능하고 접안 여유도 17분뿐입니다.</p>}
        <p>{option===0?"현재 계획을 유지하면 선박에 변경안을 전달하지 않습니다.":jit?"감속으로 18 MT(15%) 절감 예상 · 대기 소비 포함":id===0?"감속으로 예상 소비량을 줄이는 대신 도착이 늦어집니다.":"초록색 점선은 제안 항로입니다. 일정과 추가 연료 소비를 확인하세요."}</p>
        <div className="sim-row"><button onClick={()=>{if(kept)choose({...options,[id]:0});next(kept?"kept":"info")}}>이전</button>
          <button className="primary" disabled={ship.arrived||(jit&&abnormal(id))} onClick={()=>confirmPlan(true)}>선택한 계획으로 진행</button>
        </div>
        {confirming&&<dialog className="plan-confirm" aria-label="운항 계획 확인"
          ref={node=>{if(node&&!node.open)node.showModal()}} onCancel={()=>confirmPlan(false)}>
          <strong>{names[id]} · {from} → {to}</strong>
          <h2>{option===0?"현재 계획을 유지할까요?":("대안 "+(option===1?"B":"C")+"를 선박에 전달할까요?")}</h2>
          <p>{methods[option]} · {to} {jit?"외항 도착":"입항"} {local(eta+extra,to)} 현지 {extra>0?"(+"+extra+"시간)":""}</p>
          {jit&&option===1&&<p>접안 18:00 유지 · 예상 절감 $10,800</p>}
          <p>{option===0?"선박에 별도 메시지를 보내지 않고 현재 항로와 일정을 유지합니다. 알림은 계속 확인할 수 있습니다.":"선박이 수신을 확인한 뒤 최종 승인해야 변경안이 적용됩니다."}</p>
          {conflicts.length>0&&<p className="job-warning">일정 재확인 필요 · {conflicts.map(j=>j.kind).join(", ")}</p>}
          <div className="sim-row"><button onClick={()=>confirmPlan(false)}>취소</button>
            <button className="primary" onClick={()=>{confirmPlan(false);keepPlan(option===0);next(option===0?"kept":"waiting");if(!option){show([true,true,false]);if(jit)pause(false)}}}>{option===0?"현재 계획 유지":"선박에 전달"}</button></div>
        </dialog>}
      </>}
      {stage==="waiting"&&<><p>변경안 {option===1?"B":"C"} 전달 완료</p><button className="primary" onClick={()=>setPhone(id)}>선박 모바일에서 확인</button></>}
      {stage==="review"&&<><p>{id===4?"점검 결과 대기 중":"선박에서 일정 재검토를 요청했습니다."} {id===4?<button onClick={()=>setPhone(id)}>선박 모바일에서 확인</button>:reason}</p>{id!==4&&<button onClick={()=>next("compare")}>대응안 다시 검토</button>}</>}
      {stage==="approved"&&<><p>선박 수신 확인 완료 · 최종 승인 대기</p><button disabled={!preview||(jit&&abnormal(id))} className="primary" onClick={()=>{if(preview){apply({at:time,route:preview,option});next("info");setShowRoutes(true);show([true,true,!jit]);pause(false)}}}>{jit?"모의 승인 후 감속 적용":"모의 승인 후 변경 항로 적용"}</button></>}
    </aside>
  }
  return <div className="sim sim-ready">
    {startGuide}
    <svg className="sim-sea" aria-label="동아시아 모의 선박 관제 지도" onPointerLeave={sea.leave} onWheel={e=>{sea.clear();zoomBy(e.deltaY>0?.88:1.13)}}
      onPointerDown={e=>{if(!e.isPrimary||e.button!==0||(e.target as Element).closest('[role=button]'))return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,origin:center,moved:false}}}
      onPointerMove={e=>{
        const d=drag.current
        if(!d&&weather&&e.isPrimary&&!sea.pick?.fixed)sea.probe(e,offsetX,offsetY,ratio,false)
        if(!d||!e.isPrimary)return
        const dx=e.clientX-d.x,dy=e.clientY-d.y
        if(!d.moved&&Math.hypot(dx,dy)<5)return
        if(!d.moved)sea.clear()
        d.moved=true
        pan([d.origin[0]-dx/ratio,d.origin[1]-dy/ratio])
      }}
      onPointerUp={e=>{
        if(!e.isPrimary)return
        const d=drag.current
        if(d&&!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5){
          if(panelsHidden){sea.clear();setPanelsHidden(false)}
          else if(weather)sea.probe(e,offsetX,offsetY,ratio,true)
        }
        drag.current=null
      }} onPointerCancel={()=>drag.current=null}>
      <g transform={`translate(${offsetX} ${offsetY}) scale(${ratio})`}>
        {weather&&missing&&<>
          <defs><pattern id="no-weather" patternUnits="userSpaceOnUse" width="12" height="12"><path d="M0 12L12 0" stroke="#84919a" opacity=".35"/></pattern></defs>
          <rect x="-640" y="-564" width="2600" height="2162" fill="url(#no-weather)"/>
        </>}
        <image href={base+"/fleet-land.svg"} x="-640" y="-564" width="2600" height="2162"/>
        <g fill="#a1aab2" fontSize="18" fontWeight="600" textAnchor="middle">
          <text x="250" y="400">중국 연안</text><text x="573" y="246">한반도</text><text x="964" y="260">일본</text>
          <text x="498" y="656">동중국해</text><text x="949" y="692">북서태평양</text>
        </g>
        {weather&&<g pointerEvents="none">
          {alerts.map(z=><g key={z.x}>
            <rect x={z.x} y={z.y} width={step} height={step} fill={z.color} fillOpacity=".19" stroke={z.color} strokeWidth={1.5/ratio}/>
            <text x={z.x+step/2} y={z.y+step-7} fontSize={Math.min(22,13/ratio)} textAnchor="middle" fontWeight="700" fill={z.color}>{z.label}</text>
          </g>)}
          {cell&&<rect x={cell.x} y={cell.y} width={step} height={step} fill="#34769b" fillOpacity=".09" stroke="#39728d" strokeDasharray="5 3" strokeWidth={1/ratio}/>}
        </g>}
        {showRoutes&&ships.map((v,i)=>{
          const active=hover===i||id===i
          const change=changes[i],alternative=alternatives[i]
          return <g key={names[i]} fill="none" pointerEvents="none" strokeLinejoin="round"
            strokeWidth={(active?2.6:1.6)/ratio} opacity={active||id<0?0.9:0.52}>
            {routes[0]&&plans[i]?.length>1&&<polyline points={line(plans[i])} stroke="#456c9a" strokeDasharray="6 5"/>}
            {routes[1]&&<polyline points={line(v.history)} stroke="#22282e"/>}
            {routes[1]&&i===1&&target===i&&ready&&<polyline points={line(v.history.slice(1,change?change.route.length-3:undefined))} stroke="#bc392b" strokeWidth={4/ratio}/>}
            {routes[2]&&alternative&&<polyline points={line(alternative)} stroke="#15775e" strokeDasharray="12 5"/>}
          </g>
        })}
        {visiblePorts.map(([name,p])=><g key={name} role="button" aria-label={name+" "+congestion[name]} transform={coord(p)+" scale("+1/ratio+")"} onClick={()=>find(name)}>
          <rect x="-4" y="-12" width="108" height="24" rx="3" fill="white" stroke="#bbc2c8"/>
          <circle cx="6" cy="0" r="3.5" fill={congestionColor[congestion[name]]}/>
          <text x="15" y="4" fontSize="12">{name}</text>
          <text x="96" y="4" textAnchor="end" fontSize="12" fontWeight="600" fill={congestionColor[congestion[name]]}>{congestion[name]}</text></g>)}
        {ships.map(({p,angle},i)=>{
          const selected=hover===i||id===i
          const details=[trips[i][0]+" → "+trips[i][1],fuel(i)+" MT",carbon(i)+" tCO₂"].filter((_,k)=>mode[k])
          const x=labels[i][0]-markers[i][0],y=labels[i][1]-markers[i][1]
          return <g key={i} role="button" aria-label={names[i]} tabIndex={0} onKeyDown={e=>{if(e.key==="Enter")focus(i)}} onClick={()=>focus(i)} transform={coord(p)+" scale("+1/ratio+")"}>
            {ready&&target===i&&!seen&&<circle r="15" className="sim-pulse" fill="none" stroke={color(i)}/>}
            {located.id===i&&<circle key={located.seq} r="22" fill="none" stroke={color(i)} strokeWidth="3" pointerEvents="none" opacity="0" className="sim-pulse" style={{animationDuration:".8s",animationIterationCount:3}}/>}
            {selected&&<circle r="19" fill="white" stroke={color(i)} strokeWidth="2"/>}
            <g transform={"rotate("+angle.toFixed(2)+")"}>
              <path d="M-14 -6H5Q13 -5 16 0Q13 5 5 6H-14Z" fill={color(i)} stroke="#fff" strokeWidth="1.4"/>
              <path d="M-10 -4H-7V4H-10Z M-4 -3H1V3H-4Z M3 -3H7V3H3Z" fill="white" opacity=".8"/>
            </g>
            <line x1={x>0?13:-13} x2={x>0?x:x+labelWidth} y2={y+labelHeight/2} stroke={color(i)} pointerEvents="none"/>
            <g transform={coord([x,y])}>
              <rect width={labelWidth} height={labelHeight} rx="4" fill="white" stroke={selected?color(i):"#cbd2d6"} strokeWidth={selected?2:1}/>
              <text x="8" y="16" fontSize="13" fontWeight="750" fill={color(i)}>{names[i]}</text>
              {details.map((v,k)=><text key={k} x="8" y={32+15*k} fontSize="12" fill="#404852">{v}</text>)}
            </g>
          </g>
        })}
      </g>
    </svg>
    {cell&&<SeaCard pick={cell} zone={alerts.find(z=>same(z,cell))} missing={missing} obs={observations[cell.x+","+cell.y]} utc={snapshot.weather.utc}
      now={hour(time)} ships={ships} close={sea.clear} open={i=>focus(i,true)}/>}
    {panelsHidden&&<div className="map-return panel">
      <button onClick={()=>setPanelsHidden(false)}>레이어 보이기</button>
      {names.map((name,i)=>level(i)===0&&<button key={name} className="map-urgent" onClick={()=>focus(i,true)}>즉각 확인 · {name} · {status(i)}</button>)}
    </div>}
    <div className="map-panels" hidden={panelsHidden}>
    <div className="sim-brand panel">Fleet Control Tower <span>모의 선대 · 6척</span></div>
    <div className="sim-search panel"><input value={query} placeholder="선박 또는 항만 검색" aria-label="선박 또는 항만 검색" onChange={e=>search(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")find(matches[0]);if(e.key==="Escape")search("")}}/>
      {query&&<div>{matches.length?matches.map(n=><button key={n} onClick={()=>find(n)}>{n}</button>):"일치하는 결과 없음"}</div>}
    </div>
    <div className="sim-clock panel"><span>{date(hour(time))} UTC</span><button onClick={()=>calendar(-1)}>스케줄 전체보기</button></div>
    {small&&<button className="sim-layer-button panel" aria-expanded={layers} onClick={()=>setLayers(!layers)}>지도 레이어 {layers?"−":"+"}</button>}
    {(!small||layers)&&<div className="sim-layers panel">
      {!small&&<button className="layer-heading" aria-expanded={!collapsed} onClick={()=>setCollapsed(!collapsed)}>지도 레이어 <span aria-hidden="true">{collapsed?"+":"−"}</span></button>}
      {(small||!collapsed)&&<><label>선박 정보 · 최소 1개</label>
      {modes.map((m,i)=><button key={m} disabled={mode[i]&&mode.filter(Boolean).length===1} aria-pressed={mode[i]} onClick={()=>setMode(mode.map((v,j)=>j===i?!v:v))}>{mode[i]?"☑":"☐"}　{m}</button>)}
      <label>항로 및 환경 정보</label>
      <button aria-pressed={showRoutes} onClick={()=>setShowRoutes(!showRoutes)}>항로 표시　{showRoutes?"ON":"OFF"}</button>
      <button aria-pressed={weather} onClick={()=>{sea.clear();setWeather(!weather)}}>기상 · 해상　{weather?"ON":"OFF"}</button>
      <button aria-pressed={traffic} onClick={()=>setTraffic(!traffic)}>항만 혼잡도　{traffic?"ON":"OFF"}</button>
      {showRoutes&&<><label>전체 선박 · 항로 비교</label>{["계획 항로","실제 항적",changes[target]&&!jit?"변경 계획":"우회 항로"].map((r,i)=><button key={r} disabled={i===2&&!alternatives.some(Boolean)} aria-pressed={routes[i]} onClick={()=>show(routes.map((v,j)=>i===j?!v:v))}>{routes[i]?"☑":"☐"}　{r}</button>)}</>}
      </>}
      {weather&&<div className="sea-hint">{small?"해역을 탭해":"해역에 마우스를 올려"} 관측값 확인
        {alerts.map(z=><button key={z.x} style={{color:z.color}} onClick={()=>{sea.select(z);setLayers(false)}}>기상 {z.label} 예보　›</button>)}</div>}
      <button className="toggle-panels" onClick={()=>{sea.clear();setPanelsHidden(true)}}>레이어 숨기기</button>
    </div>}
    <div className="sim-alerts panel">
      <button aria-expanded={queue} onClick={()=>openQueue(!queue)}>알림 센터　{reports.length+(target<0||!ready?0:1)}　{queue?"−":"+"}</button>
      {queue&&<>
      <div className="alert-tabs">{["전체","미확인","처리 중"].map((t,k)=><button key={t} aria-pressed={tab===k} onClick={()=>filter(k)}>{t}</button>)}</div>
      {inbox.map(r=><button key={r.key} className="sim-card" style={{borderLeft:"4px solid "+(r.urgent?colors[0]:colors[2])}}
        onClick={()=>{selectReport(r.key);focus(r.id,true);markRead(old=>old.includes(r.key)?old:[...old,r.key])}}>
        <b>{names[r.id]}</b> · {readReports.includes(r.key)?"확인함":"신규"} · {r.utc.slice(-5)} UTC<br/>{r.title}
      </button>)}
      {ready&&target>=0&&(tab===0||(tab===1?!seen:!!stages[target]))?<button style={{borderLeft:"4px solid "+color(target)}} className="sim-card" onClick={()=>focus(target,true)}><b>{names[target]}</b>　{seen?"확인함":"신규"} · {jit?"07:00":"12:00"} UTC<br/>{status(target)}{jit&&!kept&&!changes[3]&&!abnormal(3)&&<><br/>예상 절감 18 MT · $10,800</>}</button>:!inbox.length&&<span>{ready?"표시할 알림이 없습니다.":"부산항 접안 정보 수신 대기 중"}</span>}</>}
    </div>
    {wins.map(windowCard)}
    {limit&&<button className="sim-toast" onClick={()=>warn(false)}>정보 창은 최대 5개입니다. 열린 창을 하나 닫아주세요. ×</button>}
    <button className="mobile-launch" aria-expanded={phone>=0} onClick={()=>setPhone(phone>=0?-1:Math.max(0,id))}>
      <svg aria-hidden="true" width="16" height="18" viewBox="0 0 16 20" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="1" width="12" height="18" rx="2.5"/><path d="M6 16h4"/></svg>
      선박 모바일{phone>=0?" 닫기":""}
    </button>
    <div className="sim-legend panel">{levels.map((l,i)=><span key={l}><i style={{background:colors[i]}}/>{l}</span>)}</div>
    {wins.length>0&&<div className="win-dock">{wins.map(a=><button key={a.id} aria-pressed={a.id===id} onClick={()=>focus(a.id,true)}>{names[a.id]}</button>)}
      <button onClick={()=>{setWins([]);warn(false);highlight(-1)}}>모두 닫기</button>
    </div>}
    </div>
    <div className="sim-zoom panel"><button onClick={()=>zoomBy(1.3)}>＋</button><button onClick={()=>zoomBy(.77)}>−</button><button onClick={()=>{scale(1);pan(home)}}>전체</button></div>
    {!syncing&&errors.length>0&&<section className="feed-status panel" role="alert">
      <strong>{keys.filter(k=>errors.includes(k)).map(k=>feeds[k]).join(", ")} 수신 지연</strong>
      <p>{offline?"연결을 복구하지 못했습니다.":"마지막 수신값으로 일시 정지했습니다. 자동 재연결 중입니다."}</p>
      {offline&&<button onClick={retry}>다시 연결</button>}
    </section>}
    {syncing&&!intro&&<div className="sim-guide"><div role="status">{errors.length?<button onClick={retry}>다시 연결</button>:"관제 데이터 수신 중"}</div></div>}
    <div ref={dock}/>
    {host&&createPortal(<Mobile requestedAt={requestedAt} id={phone} select={setPhone} fleet={snapshot.plans.data} equipment={equipment} receive={receive} ships={ships}
      onDecision={(i,text)=>{if(i!==target||stages[i]!=="waiting")return;setReason(text);update(old=>({...old,[i]:text?"review":"approved"}));setPhone(-1)}}
      time={time} done={done} stages={stages} options={options} target={target}/>,host)}
    <div className="sim-controls panel">
      <b>DEMO　{scene.title}</b>
      {hold&&analysis?<span>비교 시각 고정</span>:<button onClick={()=>pause(!paused)}>{paused?"▶ 재생":"Ⅱ 일시정지"}</button>}
      <select aria-label="배속" value={speed} onChange={e=>setSpeed(+e.target.value)}>{[1,2,4,30,60].map(x=><option key={x} value={x}>{x}×</option>)}</select>
      <button onClick={restart}>↻ 다시 시작</button>
      {typeof document!=="undefined"&&document.fullscreenEnabled&&<button onClick={()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>fullscreen(false))}}>{full?"축소":"전체 화면"}</button>}
      <button onClick={exit}>종료 ×</button>
    </div>
    {schedule!==null&&<Schedule fleet={snapshot.plans.data} initial={schedule} done={done} finish={key=>complete(prev=>prev.includes(key)?prev:[...prev,key])} preview={target>=0&&options[target]!==0&&["compare","waiting","approved"].includes(stages[target])?(options[target]===2?10:4):0} scenario={target} changes={changes} time={time} close={()=>calendar(null)} onMap={i=>{calendar(null);focus(i,true)}}/>}
  </div>
}


