"use client"
import {useState} from "react"

const layers=["계획 항로","실제 항적","우회 항로"]
export default function RouteMap({state}:{state:"normal"|"alert"|"applied"|"lost"}){
  const [visible,setVisible]=useState([true,true,true])
  const applied=state==="applied"
  const start=state==="normal"
  const route="M325 238 L440 298 587 242 701 105"
  return <div className="route-map">
    <svg viewBox="0 0 800 404" role="img" aria-label="상하이에서 부산으로 향하는 NOVA의 모의 항로">
      <path fill="#d0d5d9" d="M0 0H205L175 52 127 76 102 124 55 138 72 186 134 215 144 255 94 280 126 311 69 353 62 404H0Z M547 0H800V57L740 69 701 105 651 95 607 120 581 103 591 70Z M800 189L742 207 706 246 678 266 692 292 645 341 637 404H800Z"/>
      <ellipse cx="562" cy="158" rx="25" ry="11" fill="#c8cfd3"/>
      <ellipse cx="442" cy="161" rx="84" ry="51" fill="#d9dfe2" stroke="#929ba2" strokeDasharray="5 4"/>
      <g fill="none" strokeWidth="4" strokeLinejoin="round">
        {visible[0] && <path stroke="#3866ad" strokeDasharray="6 6" d="M134 215L246 211 442 163 701 105"/>}
        {visible[1] && <><path stroke="#222" d="M134 215L181 222 246 211"/>{!start && <path stroke="#bd382d" d="M246 211L285 217 325 238"/>}</>}
        {visible[2] && <path stroke="#13735b" strokeDasharray="15 7" d={start?"M246 211L325 238 440 298 587 242 701 105":route}/>}
      </g>
      <g fontSize="18" fill="#3e474e" fontWeight="600">
        <circle cx="134" cy="215" r="6"/><text x="74" y="198">상하이</text>
        <circle cx="701" cy="105" r="6"/><text x="712" y="130">부산</text>
        <text x="401" y="145">기상 위험</text>
        <text x="275" y="348" fill="#919aa1" letterSpacing="6">동중국해</text>
      </g>
      <g transform={start?"translate(246 211)":"translate(325 238)"}>
        <circle r="14" fill="#25292e" stroke="white" strokeWidth="3"/>
        <path d="M-6 -6L8 0 -6 6 -3 0Z" fill="white"/>
        <text y="36" x="-28" fontWeight="700" fontSize="18">NOVA</text>
      </g>
    </svg>
    <div className="route-keys">{layers.map((name,i)=><button type="button" key={name} aria-pressed={visible[i]} onClick={()=>setVisible(visible.map((v,j)=>i===j?!v:v))}>{applied?["이전 계획","실제 항적","변경 계획"][i]:name}</button>)}</div>
    <div aria-live="polite">{start?"계획 범위 내 운항":state==="lost"?"위치 수신 지연 · 마지막 위치 표시":applied?"v2 적용 · 빨간 구간은 이전 이탈 이력":"항로 이탈 · 빨간 구간 확인"} · 모의 항적</div>
  </div>
}
