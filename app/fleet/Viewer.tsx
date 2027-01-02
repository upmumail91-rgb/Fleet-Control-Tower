"use client"

import {useEffect,useRef,useState} from "react"
import {base} from "../path"
import dynamic from "next/dynamic"
import RouteMap from "./RouteMap"
import boards from "./boards.json"

const TrendExample=dynamic(()=>import("./TrendExample"),{ssr:false})

type Sheet = typeof boards[number]

const dataLinks:Record<string,string>={
  "W01-S01":"선사 일정과 대리점·공급 업체의 예약 정보를 항차와 작업 번호로 연결합니다. 해상 작업은 해당 지점의 예상 도착 시각을 기준으로 비교합니다.",
  M05:"관제 웹과 같은 작업 번호로 최신 일정과 예약 상태를 조회합니다. 완료 보고가 접수되면 실제 작업 시각과 수량 또는 인원을 양쪽 이력에 반영합니다.",
  "W01-A":"선대 조회 API로 선박별 위치와 우선순위를 받아 지도에 표시합니다. 위치 수신이 늦으면 마지막 위치와 관측 시각을 함께 보여줍니다.",
  "W01-V00":"선박 ID와 항차 ID로 운항 계획, 위치·속력, 장비 계측값과 선박 보고를 연결합니다. 중복 기록을 제외하고 승인 시각에 따라 구간별 계획값을 연결합니다. Apache ECharts로 추이를 표시하고 선박 창의 너비가 바뀌면 차트 크기와 시간 눈금을 조정합니다.",
  "W01-V01":"연료 기록과 항차별 소비 계획을 비교해 도착 시 잔량을 예상합니다. 계산에 필요한 값이 빠지면 ‘미산정’으로 표시합니다.",
  "W01-V02":"기상 API에서 해역별 관측값과 기관별 예보를 구분해 받습니다. 각 선박의 승인 항로가 예보 구역을 지나는 시간과 예보 유효 시간을 대조합니다.",
  "W01-V03":"선박 담당자가 보낸 이상 보고를 선박 ID로 연결해 발생 시각과 보고 내용을 함께 보여줍니다.",
  "W01-V05":"터미널 회신과 선박별 도착 예상을 대조합니다. 속력별 운항·대기 소비량에 연료 단가를 적용하고 외항 작업 시각과 접안 여유를 확인합니다.",
  "W01-V04":"상용 항만 API(예: 컨테이너선 대상 Portcast)에서 대기 척수와 기간별 대기시간을 조회합니다. 연동이 어려우면 AIS의 대기 구역 진입·접안 기록으로 추정하고, 항만 대리점과 선박의 보고로 보완합니다. 개별 접안 가능 시각은 터미널이나 대리점에서 별도로 확인합니다.",
  "W01-D01":"기항 순서와 항구별 급유·접안 가능 정보를 항차에 연결해 대안별 도착 시각, 연료 소비량, 탄소배출량을 비교합니다.",
  "W01-D02":"계획 전달 API로 대상 선박에 변경안을 보내고, 전송 결과와 선박의 확인 응답을 구분해 표시합니다.",
  "W01-Q01":"사건별로 보고와 조치 이력을 연결해 같은 화면에서 미해결 사건과 다음 확인 시각을 계속 추적합니다.",
  M01:"선박과 항차를 기준으로 승인 계획, AIS 관측값, 연료 보고를 연결하고 관제 웹과 같은 기준으로 도착 잔량과 누적 배출량을 계산합니다.",
  M02:"측정 시각과 출처를 항목별로 기록하고, 정정 보고는 원본에 연결합니다. 정정 검토 중에는 기존 유효값을 유지합니다.",
  M03:"변경안 버전별로 수신 확인과 재검토 요청을 기록하고 최종 승인 후 양쪽 화면의 항로와 일정을 갱신합니다.",
  M04:"선박의 회신과 첨부 자료를 육상에서 발행한 요청 번호로 연결하고, 관제 사건의 후속 확인 목록을 갱신합니다.",
}

function Board({sheet}:{sheet:Sheet}){
  const [expanded,setExpanded]=useState<number[]>([0])
  const all=expanded.length===sheet.items.length
  const phone=sheet.id.startsWith("M")
  const src=base+"/fleet-boards/"+sheet.file+"?rev="+(sheet.id==="W01-V00"?"trend-1":"jit-1")
  const title=sheet.id+" · "+sheet.name
  const toggleLabel=all?"전체 닫기":"전체 열기"

  return <div className="board-grid" id={sheet.id}>
    <div className="board-art">
      <h2>{title}</h2>
      <div className="board-meta"><span>{sheet.path}</span><span>{sheet.device}</span></div>
      <div className="board-preview">
        <span className={phone?"crop mobile":"crop desktop"}><img loading="lazy" src={src} alt={title}/></span>
      </div>
      {!phone && <p className="board-caption">{sheet.note}</p>}
      {sheet.id==="W01-V00"&&<div className="route-sheet">
        <strong>7 · 운항 데이터 추이</strong>
        <p>NOVA의 모의 항차입니다. 탭을 바꿔 지표를 비교하고 차트에서 시점별 값을 확인할 수 있습니다.</p>
        <TrendExample/>
      </div>}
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
