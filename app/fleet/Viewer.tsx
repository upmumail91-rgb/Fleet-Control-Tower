"use client"

import {useEffect,useRef,useState} from "react"
import {base} from "../path"
import DialogClose from "../DialogClose"
import RouteMap from "./RouteMap"
import boards from "./boards.json"

type Sheet = typeof boards[number]

const dataLinks:Record<string,string>={
  "W01-A":"선대 조회 API로 선박별 위치와 우선순위를 받아 지도에 표시합니다. 위치 수신이 늦으면 마지막 위치와 관측 시각을 함께 보여줍니다.",
  "W01-V00":"선박 ID와 항차 ID로 AIS 위치·속력, 선사 운항 계획, 장비 계측값과 선박 보고를 연결합니다. 같은 시점의 중복 기록은 한 번만 반영하고, 예상 잔량과 항차 누적 CO₂는 산정 기준과 함께 표시합니다.",
  "W01-V01":"연료 기록과 항차별 소비 계획을 비교해 도착 시 잔량을 예상합니다. 계산에 필요한 값이 빠지면 ‘미산정’으로 표시합니다.",
  "W01-V02":"기상 API에서 항로 구간별 예보를 받아 선박이 해당 구간을 지날 시각과 대조합니다.",
  "W01-V03":"선박 담당자가 보낸 이상 보고를 선박 ID로 연결해 발생 시각과 보고 내용을 함께 보여줍니다.",
  "W01-V04":"상용 항만 API(예: 컨테이너선 대상 Portcast)에서 대기 척수와 기간별 대기시간을 조회합니다. 연동이 어려우면 AIS의 대기 구역 진입·접안 기록으로 추정하고, 항만 대리점과 선박의 보고로 보완합니다. 개별 접안 가능 시각은 터미널이나 대리점에서 별도로 확인합니다.",
  "W01-D01":"기항 순서와 항구별 급유·접안 가능 정보를 항차에 연결해 대안별 도착 시각, 연료 소비량, 탄소배출량을 비교합니다.",
  "W01-D02":"계획 전달 API로 대상 선박에 확정안을 보내고, 전송 결과와 선박의 확인 응답을 구분해 표시합니다.",
  "W01-Q01":"사건별로 보고와 조치 이력을 연결해 같은 화면에서 미해결 사건과 다음 확인 시각을 계속 추적합니다.",
  M01:"담당 선박의 최신 운항 계획과 마지막 연료 보고를 조회해 각각의 기준 시각과 함께 표시합니다.",
  M02:"자동 수집이 어려운 항목은 선박 담당자가 직접 입력합니다. 보고 API로 측정 시각과 연료 잔량, 최근 24시간 소비량을 보내 육상 관제에 반영합니다.",
  M03:"변경 전후의 계획을 조회하고, 선박 담당자의 확인 또는 재검토 요청을 해당 계획에 연결해 육상에 전달합니다.",
}

function Board({sheet}:{sheet:Sheet}){
  const [expanded,setExpanded]=useState<number[]>([0])
  const all=expanded.length===sheet.items.length
  const modal=useRef<HTMLDialogElement>(null)
  const phone=sheet.id.startsWith("M")
  const src=base+"/fleet-boards/"+sheet.file+"?rev=routes-2"
  const title=sheet.id+" · "+sheet.name
  const toggleLabel=all?"전체 닫기":"전체 열기"

  return <div className="board-grid" id={sheet.id}>
    <div className="board-art">
      <h2>{title}</h2>
      <div className="board-meta"><span>{sheet.path}</span><span>{sheet.device}</span></div>
      <button className="board-open" aria-label={title+" 확대"} onClick={()=>modal.current?.showModal()}>
        <span className={phone?"crop mobile":"crop desktop"}><img loading="lazy" src={src} alt={title}/></span>
      </button>
      {!phone && <p className="board-caption">{sheet.note}</p>}
      {sheet.id==="W01-A" && <div className="route-sheet"><strong>W01-R01 · 항로 이탈 알림 및 우회안 비교</strong><RouteMap state="alert"/><p>계획 항로와 실제 항적을 겹쳐 보고 우회안을 켜서 경로 차이를 확인합니다.</p></div>}
    </div>
    <div className="board-notes">
      <div className="notes-heading">
        <h3>동작 및 예외</h3>
        <button aria-label={sheet.id+" 설명 "+toggleLabel} onClick={()=>setExpanded(all?[]:sheet.items.map((_,i)=>i))}>{toggleLabel}</button>
      </div>
      {phone && <p>{sheet.note}</p>}
      {sheet.items.map(([heading,body],i)=>{
        const open=expanded.includes(i)
        return <div className="note-row" key={i}>
          <button aria-expanded={open} aria-controls={sheet.id+"-"+i}
            onClick={()=>setExpanded(open?expanded.filter(n=>n!==i):[...expanded,i])}>
            <b>{i+1}</b>{heading}
          </button>
          <ul id={sheet.id+"-"+i} hidden={!open}>{body.split("\n").map((line,j)=><li key={j}>{line.replace(/^•\s*/,"")}</li>)}</ul>
        </div>
      })}
      <div className="board-data"><strong>데이터 연동안 · 설계 단계</strong>{dataLinks[sheet.id]}</div>
    </div>
    <dialog className="board-modal" ref={modal} aria-label={title}>
      <div><strong>{title}</strong>
        <DialogClose/></div>
      <div className="board-scroll">
        <img loading="lazy" src={src} alt={title+" · 동작 및 예외"}/>
      </div>
    </dialog>
  </div>
}

export default function Viewer(){
  const [mobile,setMobile]=useState(false)
  const toolbar=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const id=location.hash.slice(1)
    if(id==="mobile"||id.startsWith("M"))setMobile(true)
    if(boards.some(b=>b.id===id))requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView())
  },[])
  function choose(next:boolean){
    setMobile(next)
    history.replaceState(null,"",next?"#mobile":"#web")
    if(toolbar.current && toolbar.current.getBoundingClientRect().top<=1)
      toolbar.current.scrollIntoView({behavior:"instant"})
  }
  return <div className="board-viewer">
    <div className="board-tools" role="group" aria-label="화면 구분" ref={toolbar}>
      <button aria-pressed={!mobile} onClick={()=>choose(false)}>관제 웹</button>
      <button aria-pressed={mobile} onClick={()=>choose(true)}>선박 모바일</button>
    </div>
    {boards.filter(b=>b.id.startsWith("M")===mobile).map(sheet=><Board key={sheet.id} sheet={sheet}/>)}
  </div>
}
