"use client"
import {useState} from "react"

const forecasts=[
  {name:"ECMWF",wave:3.2,wind:27,issued:"00:00"},
  {name:"NOAA",wave:4.5,wind:37,issued:"06:00"},
  {name:"JMA",wave:3.8,wind:31,issued:"06:00"},
]

export default function ForecastExample(){
  const [source,setSource]=useState("기관별 비교")
  const rows=forecasts.filter(f=>source==="기관별 비교" || f.name===source)
  const waves=rows.map(f=>f.wave)
  const low=Math.min(...waves),high=Math.max(...waves)
  return <section className="forecast-example" aria-label="기관별 예보 선택 예시">
    <strong>항로상 예보 · 모의 데이터</strong>
    <div>동중국해 · 12월 27일 18:00 UTC 통과 예정</div>
    <div className="forecast-options">
      {["기관별 비교",...forecasts.map(f=>f.name)].map(name=>
        <button key={name} aria-pressed={source===name} onClick={()=>setSource(name)}>{name}</button>)}
    </div>
    <table aria-label="동일 통과 지점의 기관별 예보">
      <thead><tr><th>기관</th><th>유의파고</th><th>풍속</th><th>발표(UTC)</th></tr></thead>
      <tbody>{rows.map(f=><tr key={f.name}><th scope="row">{f.name}</th><td>{f.wave} m</td><td>{f.wind} kn</td><td>{f.issued}</td></tr>)}</tbody>
    </table>
    <div aria-live="polite">{rows.length>1 ? `유의파고 ${low}~${high} m · 기관 간 차이 ${(high-low).toFixed(1)} m` : source+" 단일 예보"}</div>
  </section>
}

