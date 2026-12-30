"use client"
import {Fragment,useState,useRef,useEffect} from "react"
import {Change,names,trips,date,delay,hour,events} from "./model"
import "./schedule.css"

type Props={time:number;scenario:number;changes:Record<number,Change>;onMap?:(id:number)=>void;close?:()=>void}
export default function Schedule({time,scenario,changes,onMap,close}:Props){
  const dialog=useRef<HTMLDialogElement>(null)
  const [term,search]=useState(""),[filter,setFilter]=useState("전체"),[row,expand]=useState(-1)
  const [timeline,toggle]=useState(false)
  useEffect(()=>{if(dialog.current)dialog.current.showModal()},[])
  const now=hour(time)
  const rows=trips.map(([from,to,out,eta,bunker],i)=>{
    const extra=delay(changes[i]),arrival=eta+extra
    const conflict=bunker!==null&&arrival>=bunker
    const state=now>=arrival?"입항 완료":i===scenario&&i===4?"점검 중":extra?"일정 변경":i===scenario?"확인 필요":"정상"
    return {i,from,to,out,eta,bunker,extra,arrival,conflict,state}
  })
  const list=rows.filter(r=>(filter==="전체"||r.state===filter)&&[names[r.i],r.from,r.to].some(n=>n.includes(term.trim().toUpperCase())))
  const content=<div className="schedule">
    <div className="sched-head"><strong>선대 운항 스케줄</strong>{close&&<button onClick={close}>닫기 ×</button>}</div>
    <div className="sched-meta">전체 6척　·　{date(now)} UTC 기준　·　모의 일정</div>
    <div className="sched-tools">
      <button aria-pressed={!timeline} onClick={()=>toggle(false)}>일정표</button>
      <button aria-pressed={timeline} onClick={()=>toggle(true)}>타임라인</button>
      <input aria-label="일정 검색" placeholder="선박명 또는 항만 검색" value={term} onChange={e=>search(e.target.value)}/>
      <select aria-label="일정 상태" value={filter} onChange={e=>setFilter(e.target.value)}>{["전체","정상","확인 필요","점검 중","일정 변경","입항 완료"].map(s=><option key={s}>{s}</option>)}</select>
    </div>
    {timeline&&<p>12.26 12:00 – 12.29 12:00 UTC　 ━ 운항　◆ 급유　│ 현재</p>}
    <div className={timeline?"sched-scroll":"sched-scroll sched-list"}><table><thead><tr><th>선박명</th><th>항로</th>{timeline?<th>26일 12시　　　　　27일 12시　　　　　28일 12시　　　　　29일 12시</th>:<><th>출항 실적</th><th>입항 계획 / 예상</th><th>급유 예정</th></>}<th>상태</th></tr></thead>
    <tbody>{list.map(({i,from,to,out,eta,bunker,extra,arrival,conflict,state})=><Fragment key={i}>
      <tr onClick={()=>expand(row===i?-1:i)}><th><button aria-expanded={row===i}>{row===i?"−":"+"}　{names[i]}</button></th>
      <td>{from} → {to}</td>
      {timeline?<td><div className="sched-line"><i style={{left:(out+24)/.72+"%",width:(arrival-out)/.72+"%"}}/><b style={{left:(now+24)/.72+"%"}}/>{bunker!==null&&<span style={{left:(bunker+24)/.72+"%"}}>◆</span>}</div></td>:<>
      <td>{date(out)}</td><td>{date(arrival)}{extra>0&&<em>기존 {date(eta)} (+{extra}시간)</em>}</td>
      <td>{bunker!==null?date(bunker):"—"}{conflict&&<em>급유 일정 재확인</em>}</td></>}
      <td>{state}{conflict&&timeline&&<em>급유 일정 재확인</em>}</td></tr>
      {row===i&&<tr className="expanded-trip"><td colSpan={timeline?4:6}><div className="sched-details">
        <strong>{names[i]} · {extra?"변경 계획 v2":"선사 계획 v1"} {i===scenario?" · "+events[i][0]:""}</strong>
        <div>{date(out)}　{from} 출항 완료</div>
        <div>{date(arrival)}　{to} 입항 {now>=arrival?"완료":"예정"} {extra>0&&" · 기존 "+date(eta)}</div>
        {bunker!==null&&<div>{date(bunker)}　{to} 급유 {conflict?"· 입항 시각과 충돌, 재조정 필요":"예정"}</div>}
        <div>{date(Math.max(eta+8,arrival+3))}　{to} 출항 예정</div>
        {onMap&&<button onClick={()=>onMap(i)}>지도에서 보기 ↗</button>}
      </div></td></tr>}
    </Fragment>)}</tbody></table></div>
    {!list.length&&<p>조건에 맞는 일정이 없습니다.</p>}
  </div>
  return close?<dialog className="sched-modal" ref={dialog} onCancel={close} aria-label="선대 운항 스케줄">{content}</dialog>:content
}
