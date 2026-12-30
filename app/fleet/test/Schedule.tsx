"use client"
import {Fragment,useState,useRef,useEffect} from "react"
import {Change,date,delay,hour,events} from "./model"
import {workFor,kinds,local} from "./work"
import "./schedule.css"

type Props={fleet:import("./feeds").Data["plans"];initial:number;done:string[];finish:(key:string)=>void;preview:number;time:number;scenario:number;changes:Record<number,Change>;onMap?:(id:number)=>void;close?:()=>void}
export default function Schedule({fleet,initial,done,finish,preview,time,scenario,changes,onMap,close}:Props){
  const {trips,names,schedules}=fleet
  const dialog=useRef<HTMLDialogElement>(null)
  const [term,search]=useState(names[initial]??""),[filter,setFilter]=useState("전체"),[row,expand]=useState(initial)
  const [zone,setZone]=useState("local"),[kind,setKind]=useState("전체 작업"),[day,setDay]=useState("")
  const stamp=(t:number,port:string)=>zone==="UTC"?date(t):zone==="operator"?date(t+9):local(t,port)
  const [timeline,toggle]=useState(false)
  useEffect(()=>{if(dialog.current)dialog.current.showModal()},[])
  const now=hour(time)
  const rows=trips.map(([from,to,out,eta],i)=>{
    const extra=delay(changes[i]),arrival=eta+extra
    const pending=i===scenario&&!extra?preview:0
    const jobs=workFor(schedules[i],eta,extra||pending,done)
    const active=jobs.filter(j=>!j.complete)
    const conflict=active.some(j=>j.conflict)
    const state=now>=arrival?"입항 완료":i===scenario&&i===4?"점검 중":extra?"일정 변경":i===scenario?"확인 필요":"정상"
    return {i,from,to,out,eta,extra,arrival,conflict,state,pending,jobs,active}
  })
  const list=rows.filter(r=>(!day||[stamp(r.out,r.from),stamp(r.arrival,r.to),...r.jobs.map(j=>stamp(j.at,r.to))].some(d=>d.startsWith(day)))&&(kind==="전체 작업"||r.active.some(j=>j.kind===kind))&&(filter==="전체"||r.state===filter)&&[names[r.i],r.from,r.to].some(n=>n.includes(term.trim().toUpperCase())))
  const content=<div className="schedule">
    <div className="sched-head"><strong>선대 운항 스케줄</strong>{close&&<button onClick={close}>닫기 ×</button>}</div>
    <div className="sched-meta">조회 {list.length} / 6척　·　{date(now)} UTC 기준　·　모의 일정</div>
    <div className="sched-tools">
      <button aria-pressed={!timeline} onClick={()=>toggle(false)}>일정표</button>
      <button aria-pressed={timeline} onClick={()=>toggle(true)}>타임라인</button>
      <select aria-label="시각 기준" value={zone} onChange={e=>setZone(e.target.value)}><option value="local">항구 현지 시각</option><option value="operator">담당자 시각 (서울)</option><option>UTC</option></select>
      <select aria-label="일정 날짜" value={day} onChange={e=>setDay(e.target.value)}><option value="">전체 날짜</option>{["12.26","12.27","12.28","12.29"].map(d=><option key={d}>{d}</option>)}</select>
      <select aria-label="작업 유형" value={kind} onChange={e=>setKind(e.target.value)}>{["전체 작업",...kinds].map(k=><option key={k}>{k}</option>)}</select>
      <input aria-label="일정 검색" placeholder="선박명 또는 항만 검색" value={term} onChange={e=>search(e.target.value)}/>
      <select aria-label="일정 상태" value={filter} onChange={e=>setFilter(e.target.value)}>{["전체","정상","확인 필요","점검 중","일정 변경","입항 완료"].map(s=><option key={s}>{s}</option>)}</select>
      <button onClick={()=>{search("");setDay("");setFilter("전체");setKind("전체 작업");expand(-1)}}>초기화</button>
    </div>
    {timeline&&<p>12.26 12:00 – 12.29 12:00 UTC　 ━ 운항　◆ 작업　│ 현재</p>}
    <div className={timeline?"sched-scroll":"sched-scroll sched-list"}><table><thead><tr><th>선박명</th><th>항로</th>{timeline?<th>26일 12시　　　　　27일 12시　　　　　28일 12시　　　　　29일 12시</th>:<><th>출항 실적</th><th>입항 계획 / 예상</th><th>작업 예정</th></>}<th>상태</th></tr></thead>
    <tbody>{list.map(({i,from,to,out,eta,extra,arrival,conflict,state,pending,jobs,active})=><Fragment key={i}>
      <tr onClick={()=>expand(row===i?-1:i)}><th><button aria-expanded={row===i}>{row===i?"−":"+"}　{names[i]}</button></th>
      <td>{from} → {to}</td>
      {timeline?<td><div className="sched-line"><i style={{left:(out+24)/.72+"%",width:(arrival-out)/.72+"%"}}/><b style={{left:(now+24)/.72+"%"}}/>{active.map(j=><span key={j.key} title={j.kind+" "+date(j.at)+" UTC"} style={{left:(j.at+24)/.72+"%"}}>◆</span>)}</div></td>:<>
      <td>{stamp(out,from)}</td><td>{stamp(arrival,to)}{extra>0&&<em>기존 {stamp(eta,to)} (+{extra}시간)</em>}</td>
      <td>{active.length?active.length+"건 · "+active.map(j=>j.kind).join(", "):"없음"}</td></>}
      <td>{state}{conflict&&<em>{pending?"충돌 예상":"작업 재확인 필요"}</em>}</td></tr>
      {row===i&&<tr className="expanded-trip"><td colSpan={timeline?4:6}><div className="sched-details">
        <strong>{names[i]} · {extra?"변경 계획 v2":"선사 계획 v1"} {i===scenario?" · "+(fleet.jit?"운항 효율 개선":events[i][0]):""}</strong>
        {fleet.jit&&i===3&&<div>부산 접안 {stamp(21,to)} · 대기 {extra||pending?2:6}시간 {extra?"· 예상 절감 $10,800":""}</div>}
        <div>{stamp(out,from)}　{from} 출항 완료</div>
        <div>{stamp(arrival,to)}　{to} {fleet.jit&&i===3?"외항 도착":"입항"} {now>=arrival?"완료":"예정"} {extra>0&&" · 기존 "+stamp(eta,to)}</div>
        <div className="job-summary">{kinds.map(k=><span key={k}>{k} <b>{active.some(j=>j.kind===k)?"있음":"없음"}</b></span>)}</div>
        {pending>0&&<strong>대안 {pending===4?"B":"C"} 검토 중 · 입항 예상 {stamp(eta+pending,to)} · 기존 예약 유지</strong>}
        {jobs.map(j=><div className="job-item" key={j.key}>
          <div><strong>{j.kind} · {j.complete?"완료":j.conflict&&!pending?"재확인 필요":"확정"}</strong>　{j.place}
            <div>{local(j.at,to)} 현지　/　{date(j.at)} UTC</div>
            <div>{j.company} · {j.detail}</div>
            {j.conflict&&<em>{pending?"충돌 예상":"재확인 필요"} · {j.offshore?"외항":"항구"} 도착 예상 {stamp(j.arrival,to)} · 예약 유지</em>}
          </div>
          {!j.complete&&now>=Math.max(j.at,j.arrival)&&!pending&&<button onClick={()=>finish(j.key)}>모의 완료 보고 접수</button>}
        </div>)}
        <div>{stamp(Math.max(eta+8,arrival+3),to)}　{to} 출항 예정</div>
        {onMap&&<button onClick={()=>onMap(i)}>지도에서 보기 ↗</button>}
      </div></td></tr>}
    </Fragment>)}</tbody></table></div>
    {!list.length&&<p>조건에 맞는 일정이 없습니다.</p>}
  </div>
  return close?<dialog className="sched-modal" ref={dialog} onCancel={close} aria-label="선대 운항 스케줄">{content}</dialog>:content
}
