import CrewInfo from "./CrewInfo"
import {useEffect,useRef,useState,type FormEvent} from "react"
import {date,delay,hour,proposal} from "./model"
import type {Data} from "./feeds"
import {local,kinds,workFor} from "./work"
import "./mobile.css"

export type VesselReport={id:number;title:string;details:string[];job?:string;added?:number;inspection?:boolean;urgent?:boolean}
type Props={requestedAt?:number;receive:(report:VesselReport)=>string;onDecision:(id:number,reason:string)=>void;id:number;select:(id:number)=>void;fleet:Data["plans"];equipment:Data["equipment"];ships:Data["positions"];time:number;done:string[];stages:Record<number,string>;options:Record<number,number>;target:number}
const titles=["운항 현황","운항 정보 보고","변경 계획 확인","요청 및 회신","작업 일정"]
const types=["정기","이상","입출항","급유"]
const stamp=(t:number)=>new Date(Date.UTC(2026,11,27,12)+Math.floor(t*60)*60000).toISOString().slice(0,16)
function summary(form:HTMLFormElement){
  return Array.from(form.querySelectorAll<HTMLInputElement>("input,select,textarea")).flatMap(input=>{
    const value=input.type==="file"?input.files?.[0]?.name:input.value.trim()
    return value?[(input.closest("label")?.firstChild?.textContent||"")+" "+(input.type==="datetime-local"?value.replace("T"," "):value)]:[]
  })
}
function Attachment(){
  const [file,set]=useState("")
  return <label>사진·문서 첨부 (선택)<input type="file" accept="image/*,.pdf" onChange={e=>set(e.target.files?.[0]?.name||"")}/>
    {file&&<button type="button" onClick={e=>{e.currentTarget.parentElement.querySelector("input").value="";set("")}}>{file} 삭제 ×</button>}</label>
}

export default function Mobile(props:Props){
  const {id,select,fleet}=props
  const [pos,place]=useState<number[]>()
  const panel=useRef<HTMLElement>(null)
  const [visited,visit]=useState<number[]>([])
  useEffect(()=>{
    if(id<0)return
    visit(old=>old.includes(id)?old:[...old,id])
    panel.current?.focus()
    const owner=panel.current.ownerDocument.defaultView
    function escape(e:KeyboardEvent){if(e.key==="Escape"&&!owner.document.querySelector("dialog[open]"))select(-1)}
    owner.addEventListener("keydown",escape)
    return ()=>owner.removeEventListener("keydown",escape)
  },[id,select])
  function move(x:number,y:number){
    const rect=panel.current.getBoundingClientRect()
    place([Math.max(0,Math.min(innerWidth-rect.width,x)),Math.max(0,Math.min(innerHeight-rect.height-12,y))])
  }
  useEffect(()=>{
    function fit(){if(pos&&id>=0)move(pos[0],pos[1])}
    window.addEventListener("resize",fit)
    return ()=>window.removeEventListener("resize",fit)
  },[pos,id])
  return <aside className="vessel-phone" role="dialog" aria-label="선박 모바일" hidden={id<0} ref={panel} tabIndex={-1} style={pos?{left:pos[0],top:pos[1],right:"auto",bottom:"auto"}:undefined}>
    <div className="vp-bar" onPointerDown={e=>{
      if(panel.current.ownerDocument!==document||(e.target as Element).closest("select,button")||innerWidth<=700)return
      const el=e.currentTarget,rect=panel.current.getBoundingClientRect(),dx=e.clientX-rect.left,dy=e.clientY-rect.top
      el.setPointerCapture(e.pointerId)
      el.onpointermove=ev=>move(ev.clientX-dx,ev.clientY-dy)
      el.onlostpointercapture=()=>{el.onpointermove=null}
    }}>
      <strong>선박 모바일</strong>
      <select aria-label="담당 선박" value={id} onChange={e=>select(Number(e.target.value))}>{fleet.names.map((n,i)=><option key={n} value={i}>{n}</option>)}</select>
      <button aria-label="선박 모바일 닫기" onClick={()=>select(-1)}>닫기 ×</button>
    </div>
    {visited.map(i=><Vessel key={i} {...props} id={i} active={id===i}/>)}
  </aside>
}

function Vessel({onDecision,requestedAt,receive,id,active,fleet,ships,equipment,time,done,stages,options,target}:Props&{active:boolean}){
  const stage=stages[id],option=options[id]??1
  const [page,go]=useState(0),[back,origin]=useState(0),[kind,choose]=useState(0)
  const [history,record]=useState<{message:string;details:string[]}[]>([]),[notice,notify]=useState("")
  const [job,open]=useState("")
  const [answers,answer]=useState<Record<string,string>>({})
  const [filter,tab]=useState(0),[confirm,ask]=useState("")
  const [drafts,save]=useState<number[]>([])
  const scroll=useRef<HTMLDivElement>(null)
  const now=hour(time),[from,to,out,eta]=fleet.trips[id],ship=ships[id],eq=equipment[id],change=fleet.changes[id]
  const jit=fleet.jit&&id===3
  const sent=id===target&&["waiting","approved","review"].includes(stage)&&id!==4
  const plan=!change&&sent
  const variant=sent&&option===2?"C":"B",extra=variant==="B"?4:10
  const planKey="plan"+variant
  const response=sent&&stage==="approved"?"수신 확인 · 승인 대기":sent&&stage==="review"?"재검토 요청":undefined
  const requestTime=id===4?requestedAt:undefined
  const request=id===1||(id===4&&target===4&&stage==="review")
  const jobs=workFor(fleet.schedules[id],eta,delay(change),done)
  const pending=jobs.filter(j=>!j.complete)
  const offset=["부산","요코하마","오사카"].includes(ship.arrived?to:from)?9:8
  const roll=(n:number)=>{go(n);ask("");notify("");scroll.current?.scrollTo(0,0)}
  function work(key:string){origin(page);open(key);roll(4)}
  function log(text:string,details:string[]=[]){
    const message="M-"+String(history.length+1).padStart(3,"0")+" · "+text+" · "+date(now)+" UTC"
    record(old=>[{message,details},...old]);notify(message)
  }
  function respond(key:string,text:string,details:string[]=[]){
    if(key===planKey){
      if(!plan||stage!=="waiting")return
      onDecision(id,text.startsWith("재검토")?text:"")
      go(0)
    }else{
      receive({id,title:text,details,inspection:key==="1"})
      answer(old=>({...old,[key]:text}))
    }
    ask("");log(text,details)
  }
  const points=(line:number[][])=>line.map(p=>p.join(",")).join(" ")
  const route=<details><summary>항로 보기</summary><svg viewBox="245 245 920 710" aria-label="계획 항로와 실제 항적">
    <polyline points={points(change?.route??fleet.plans[id])} fill="none" stroke="#73869a" strokeWidth="9" strokeDasharray="16 9"/>
    <polyline points={points(ship.history)} fill="none" stroke="#14776d" strokeWidth="10"/>
    {page===2&&!jit&&id!==0&&<polyline points={points(proposal(id,ship.history,option))} fill="none" stroke="#c74e1b" strokeWidth="8" strokeDasharray="10 5"/>}
    <circle cx={ship.p[0]} cy={ship.p[1]} r="18" fill="#df5724"/>
  </svg>점선 계획 항로 · 실선 실제 항적 · 주황색 현재 위치{page===2&&(jit||id===0?" · 감속안은 동일 항로 유지":" · 주황 점선 변경안")}</details>
  return <div className="vp-app" hidden={!active}>
    <div className="vp-title"><strong>{titles[page]}</strong><small>M0{page+1}</small></div>
    <small>선내 {date(now+offset)} (UTC+{offset})　/　{date(now)} UTC</small>
    <div className="vp-body" ref={scroll}>
      {page===0&&<>
        {id===4&&request&&!answers[1]&&<section><strong>점검 요청 · 기관실 냉각수 펌프</strong><button className="vp-main" onClick={()=>{tab(1);roll(3)}}>점검 요청 확인</button></section>}
        {plan&&<section><strong>전달된 변경안 {variant} · {response||"수신 확인 대기"}</strong>
          <p>{jit?"18 → 15 kn · 부산 외항 16:00 도착":to+" 입항 "+extra+"시간 지연 예상"}</p><button className="vp-main" onClick={()=>roll(2)}>변경 계획 확인</button></section>}
        <section><strong>{from} → {to}</strong>
          <p>출항 실적 <b>{local(out,from)} 현지</b></p><p>{jit?"외항 도착":"입항"} {ship.arrived?"실적":"예정"} <b>{local(eta+delay(change),to)} 현지</b></p>
          <p>현재 속력 <b>{ship.arrived?0:ship.speed} kn</b></p>{route}</section>
        <CrewInfo vessel={fleet.names[id]} id={id} mobile/>
        <section><strong>연료 및 배출량</strong><p>현재 잔량 <b>{eq.fuel} MT</b></p><p>출항 후 소비량 <b>{eq.consumed} MT</b></p>
          <p>{jit?"접안":"도착"} 예상 잔량 <b>{eq.reserve} MT</b></p><p>항차 누적 CO₂ <b>{eq.carbon} t · 추정</b></p>
          <details><summary>출처 보기</summary>모의 선박 장비 API 및 급유 보고 · 누적 소비량 × 가상 배출계수 3.114</details></section>
        <section><strong>작업 예정 {pending.length}건</strong>{kinds.map(k=>{
          const item=pending.find(j=>j.kind===k)
          return <button key={k} className="vp-line" disabled={!item} onClick={()=>work(item.key)}>{k}<b>{item?"있음　›":"없음"}</b></button>
        })}<button onClick={()=>work("")}>작업 일정 및 이력</button></section>
        <button className="vp-main" onClick={()=>roll(1)}>보고 작성</button>
      </>}
      <div hidden={page!==1}>
        <div className="vp-tabs">{types.map((t,i)=><button key={t} aria-pressed={kind===i} onClick={()=>{choose(i);notify("")}}>{t}</button>)}</div>
        {kind===3&&pending.some(j=>j.kind==="급유")&&<p>급유 보고를 전송하면 예정된 급유 작업도 완료됩니다.</p>}
        {types.map((t,i)=><div key={t} hidden={kind!==i}>{kind===i||drafts.includes(i)?<Report type={i} now={now} offset={offset} fuel={eq.fuel}
          save={()=>{save(old=>old.includes(i)?old:[...old,i]);notify(t+" 보고 임시 저장")}}
          mark={()=>save(old=>old.includes(i)?old:[...old,i])}
          send={(details,added)=>{
            const error=receive({id,title:t+" 보고",details,added,urgent:i===1})
            if(error)return error
            save(old=>old.filter(v=>v!==i));log(t+" 보고 · 관제 접수",details)
            return ""
          }}/>:null}</div>)}
      </div>
      {page===2&&plan&&<>
        <section><strong>{jit||id===0?"감속":id===3?"입항 조정":"우회"}안 {variant} · {response||"수신 확인 대기"}</strong><p>최종 승인 전까지 기존 계획 유지</p></section>
        <section><strong>{from} → {to} · 항구 현지 시각</strong>
        <table><thead><tr><th>비교 항목</th><th>현재</th><th>변경안 {variant}</th></tr></thead>
        <tbody><tr><td>{jit?"외항 도착":"입항 예정"}</td><td>{local(eta,to)}</td><td>{local(eta+extra,to)}</td></tr>
        {jit&&<tr><td>속력</td><td>18 kn</td><td>15 kn</td></tr>}
        <tr><td>예상 소비</td><td>{id===0?480:120} MT</td><td>{jit?102:id===0?(extra===4?440:420):(extra===4?128:142)} MT</td></tr>
        <tr><td>{jit?"접안 잔량":"도착 잔량"}</td><td>{eq.reserve} MT</td><td>{eq.reserve+(jit?18:id===0?(extra===4?40:60):(extra===4?-8:-22))} MT</td></tr></tbody></table>
        {route}</section>
        <section><strong>선박 확인 사항</strong>{jit&&<p>선식 17:00 · 접안 18:00 유지 · 18 MT 절감 예상</p>}<p>{jit||id===0?"연료 절감을 위한 감속":"운항 위험 대응"} · 입항 {extra}시간 지연 예상</p>
        <p>기상과 연료, 접안 가능 시각 확인</p><button onClick={()=>work(pending[0]?.key||"")}>작업 일정 확인</button></section>
        {!response&&!confirm&&<><button className="vp-main" onClick={()=>ask("ack")}>수신 확인</button><button onClick={()=>ask("review")}>재검토 요청</button></>}
        {confirm==="ack"&&<section>변경안 {variant}의 수신을 확인할까요?<button className="vp-main" onClick={()=>respond(planKey,"수신 확인 · 승인 대기")}>확인</button><button onClick={()=>ask("")}>취소</button></section>}
        {confirm==="review"&&<form onSubmit={e=>{e.preventDefault();const reason=String(new FormData(e.currentTarget).get("reason")).trim();if(reason)respond(planKey,"재검토 요청 · "+reason);else notify("재검토 사유를 입력하세요")}}>
          <label>재검토 사유<textarea required maxLength={500} name="reason"/></label><button className="vp-main">요청 전송</button><button type="button" onClick={()=>ask("")}>취소</button></form>}
      </>}
      {page===2&&!plan&&<section>계획이 갱신되었습니다. 운항 현황에서 적용된 일정을 확인하세요.</section>}
      <div hidden={page!==3}>
        <div className="vp-tabs">{["변경 계획","점검 요청","추가 정보","완료 이력"].map((t,i)=><button key={t} aria-pressed={filter===i} onClick={()=>{tab(i);notify("")}}>{t}</button>)}</div>
        {filter===0&&(plan?<section><button onClick={()=>roll(2)}>변경안 {variant} · {response||"확인 대기"} ›</button></section>:<section>확인할 변경 계획이 없습니다.</section>)}
        {[1,2].map(n=><section key={n} hidden={filter!==n}>
          {answers[n]?<p>{answers[n]}</p>:!request||(id===4&&n!==1)?<p>대기 중인 요청이 없습니다.</p>:<>
            <strong>{n===1?"기관실 냉각수 펌프 점검":"냉각수 온도 추가 확인"} · {id===4&&n===1?"관제 요청":"예시"}</strong>
            <p>육상 관제팀 · {requestTime===undefined?"12.27 11:55":date(requestTime)} UTC</p><p>회신 기한 {date((requestTime??0)+1)} UTC {now>(requestTime??0)+1?"· 지연":""}</p>
            <details><summary>관련 보고 보기</summary>{id===4?"12:00 UTC 기관 냉각 계통 점검 요청":"11:45 UTC 냉각수 펌프 진동 발생 · 11:50 UTC 접수"}</details>
            <form onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);const text=String(data.get("note")).trim();if(!text)return notify("내용을 입력하세요");respond(String(n),(n===1?"점검":"추가 정보")+" 회신 완료 · "+data.get("value")+(n===2?" °C":"")+" · "+text,summary(e.currentTarget))}}>
            {n===1?<label>점검 결과<select name="value"><option>정상</option><option>이상 확인</option><option>미확인</option></select></label>:<label>냉각수 온도 (°C)<input type="number" step="any" name="value" required/></label>}
            <label>확인 내용 및 조치·미확인 사유<textarea name="note" required maxLength={500}/></label><Attachment/>
            <button type="button" onClick={()=>notify("회신 초안 임시 저장")}>임시 저장</button><button className="vp-main">회신 전송</button></form>
          </>}
        </section>)}
        {filter===3&&(history.length?history.map(h=><section key={h.message}>{h.message}{h.details.map((d,i)=><p key={i}>{d}</p>)}</section>):<section>완료 이력이 없습니다.</section>)}
      </div>
      {page===4&&<>
        <button onClick={()=>roll(back)}>← {titles[back]}</button>
        {!jobs.length&&<section>등록된 작업이 없습니다.</section>}
        {jobs.map(j=><section key={j.key}>
          <button className="vp-line" aria-expanded={job===j.key} onClick={()=>open(job===j.key?"":j.key)}>{j.kind}<b>{j.complete?"완료":j.conflict?"재확인 필요":"확정"} {job===j.key?"−":"＋"}</b></button>
          {job===j.key&&<><p>{j.place}</p><p>{local(j.at,to)} 현지 / {date(j.at)} UTC</p><p>{j.company}</p><p>{j.detail}</p>
            {jit&&plan&&<p>감속안 적용 시 외항 도착 16:00 · 작업까지 1시간 여유</p>}
            {plan&&!j.complete&&j.arrival+extra>=j.at&&<p className="vp-alert">변경안 {variant} 적용 시 {j.offshore?"외항":"항구"} 도착 예상 {local(j.arrival+extra,to)} · 예약 재확인 필요</p>}
            {!j.complete&&<form onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);if(!String(data.get("place")).trim()||data.getAll("amount").every(v=>Number(v)===0))return notify("작업 장소와 실제 수량 또는 인원을 확인하세요");const details=summary(e.currentTarget)
              const error=receive({id,job:j.key,title:j.kind+" 완료 보고",details,added:j.kind==="급유"?Number(data.get("amount")):undefined})
              if(error)return notify(error)
              log(j.kind+" 완료 보고 · 관제 접수",details)}}>
              <label>실제 작업 장소<input name="place" required defaultValue={j.place}/></label>
              <label>작업 시각 (UTC)<input type="datetime-local" required defaultValue={stamp(now)} max={stamp(now)}/></label>
              {(j.kind.startsWith("선원")?["승선 인원","하선 인원"]:[j.kind==="급유"?"급유량 (MT)":"공급 수량"]).map(l=><label key={l}>{l}<input name="amount" type="number" required min={j.kind==="급유"?0.01:0} step={j.kind==="급유"?0.01:1}/></label>)}
              <button className="vp-main">작업 완료 보고</button></form>}
          </>}
        </section>)}
        <button onClick={()=>{roll(3);tab(3)}}>완료 이력</button>
      </>}
    </div>
    {notice&&<div className="vp-notice" role="status">{notice}</div>}
    <small>모의 전송 · 현재 관제 화면과 공유 · 다시 시작 시 초기화</small>
    <div className="vp-tabs vp-nav">{["운항 현황","정보 보고","요청/계획"].map((s,i)=><button key={s} aria-pressed={(page===4?0:page===2?3:page)===[0,1,3][i]} onClick={()=>{roll([0,1,3][i]);if(i===2)tab(request?1:0)}}>{s}{i===1&&drafts.length?" · "+drafts.length:""}</button>)}</div>
  </div>
}

function Report({type,now,offset,fuel,mark,save,send}:{type:number;now:number;offset:number;fuel:number;mark:()=>void;save:()=>void;send:(details:string[],added?:number)=>string}){
  const [upload,resetUpload]=useState(0)
  const [when,setWhen]=useState(stamp(now)),[correct,edit]=useState(false),[state,status]=useState("항해 중")
  const [error,warn]=useState(""),[second,add]=useState(false),[event,choose]=useState("입항")
  function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault()
    const form=e.currentTarget
    for(const field of Array.from(form.querySelectorAll<HTMLInputElement>("input[required],textarea[required]"))){
      if(!field.value.trim()){field.focus();warn("필수 내용을 입력하세요");return}
    }
    const error=send(summary(form),type===3?Number(new FormData(form).get("bunker")):undefined)
    if(error){warn(error);return}
    warn("");form.reset();resetUpload(n=>n+1);setWhen(stamp(now));status("항해 중");add(false);edit(false);choose("입항")
  }
  const localTime=when?new Date(Date.parse(when+"Z")+offset*3600000):null
  return <form onChange={mark} onSubmit={submit}>
    <label>{["측정","발생","이벤트","공급"][type]} 시각 (UTC)<input type="datetime-local" value={when} onChange={e=>setWhen(e.target.value)} max={stamp(now)} required/></label>
    {localTime&&Number.isFinite(+localTime)&&<small>선내 {localTime.toISOString().slice(0,16).replace("T"," ")} (UTC+{offset})</small>}
    {type===0&&<>
      <label>운항 상태<select value={state} onChange={e=>status(e.target.value)}>{["항해 중","정박","접안","미확인"].map(s=><option key={s}>{s}</option>)}</select></label>
      {state==="미확인"&&<label>미확인 사유<input required/></label>}
      <p>현재 잔량 {fuel} MT · 모의 탱크 용량 1,000 MT</p>
      <button type="button" onClick={()=>{edit(!correct);mark()}}>{correct?"정정 취소":"장비값 정정"}</button>
      {correct&&<><label>현재 연료 잔량 (MT)<input type="number" min="0" max="1000" step="0.01" defaultValue={fuel} required/></label><label>정정 사유<input required/></label></>}
      <label>최근 24시간 VLSFO 소비량 (MT)<input type="number" step="0.01" min="0" required/></label>
      {second&&<label>최근 24시간 MGO 소비량 (MT)<input type="number" step="0.01" min="0" required/></label>}
      <button type="button" onClick={()=>{add(!second);mark()}}>{second?"MGO 삭제":"연료 종류 추가"}</button>
    </>}
    {type===1&&<><label>발생 위치<input required/></label><label>설비<input required/></label><label>증상<textarea required maxLength={500}/></label><Attachment key={upload}/></>}
    {type===2&&<><label>항구<input required/></label><label>이벤트<select value={event} onChange={e=>choose(e.target.value)}>{["입항","대기 시작","접안","출항"].map(s=><option key={s}>{s}</option>)}</select></label>{event==="대기 시작"&&<label>대기 사유<input required/></label>}</>}
    {type===3&&<><label>급유항·위치<input required/></label><label>연료 종류<select><option>VLSFO</option><option>MGO</option></select></label><label>실제 급유량 (MT)<input name="bunker" type="number" required min="0.01" step="0.01"/></label></>}
    <label>특이 사항 (선택)<textarea maxLength={500}/></label>
    {error&&<small role="alert">{error}</small>}
    <div className="vp-tabs"><button type="button" onClick={save}>임시 저장</button><button className="vp-main">보고 전송</button></div>
  </form>
}
