import "./trend.css"
import {memo,useEffect,useRef,useState} from "react"
import {init,use,type ECharts} from "echarts/core"
import {LineChart} from "echarts/charts"
import {GridComponent,TooltipComponent,MarkLineComponent} from "echarts/components"
import {SVGRenderer} from "echarts/renderers"
import {date,hour} from "./model"
import type {Data} from "./feeds"

use([LineChart,GridComponent,TooltipComponent,MarkLineComponent,SVGRenderer])
const tabs=["연료","탄소배출","속도"]
const units=["MT","tCO₂","kn"]
const titles=["누적 연료 소비량","누적 CO₂ 추정량","운항 속도"]
const accent=["#1463ad","#087b72","#6851b4"]
type Props={sample:Data["equipment"][number];positions:Data["positions"][number];positionTime:number;arrived:boolean;delayed:string[]}

export default memo(function VoyageChart({sample,positions,positionTime,arrived,delayed}:Props){
  const [tab,setTab]=useState(0)
  const el=useRef<HTMLDivElement>(null)
  const chart=useRef<ECharts|null>(null)
  const stale=delayed.includes(tab===2?"positions":"equipment")
  const unit=units[tab],color=accent[tab]
  const speed=arrived?0:positions.speed
  const current=[sample.consumed,sample.carbon,speed][tab]
  const last=sample.history.at(-1)!
  const latest=tab===2?(arrived?positions.eta:hour(positionTime)):last.t
  useEffect(()=>{
    const node=el.current!
    const instance=init(node,undefined,{renderer:"svg"})
    chart.current=instance
    const observer=new ResizeObserver(()=>instance.resize())
    observer.observe(node)
    return ()=>{observer.disconnect();instance.dispose();chart.current=null}
  },[])
  useEffect(()=>{
    const history=sample.history
    const rows=history.filter(r=>r.t<=latest).map(r=>[r.t,[r.consumed,r.carbon,r.speed][tab],tab===2?r.plannedSpeed:r.planned])
    if(tab===2&&latest>rows[rows.length-1][0])rows.push([latest,speed,arrived?0:last.plannedSpeed])
    const plan=tab!==1
    const times=(t:number)=>date(t).slice(6)
    const common={type:"line",showSymbol:false,connectNulls:false,step:tab===2?"end":false}
    const approval=sample.approval
    chart.current?.setOption({
      animation:false,grid:{left:39,right:19,top:12,bottom:23},
      textStyle:{fontFamily:"Pretendard Variable, sans-serif",fontSize:11,color:"#536578"},
      tooltip:{trigger:"axis",confine:true,renderMode:"richText",textStyle:{fontSize:12},
        axisPointer:{snap:true,label:{formatter:({value}:{value:number})=>date(value)+" UTC"}},
        valueFormatter:(value:number)=>value+" "+unit},
      xAxis:{type:"value",min:rows[0][0],max:latest,splitNumber:3,axisLabel:{formatter:times,hideOverlap:true,fontSize:10,color:"#536578"},
        splitLine:{show:false},axisLine:{lineStyle:{color:"#c5d0dc"}},axisTick:{show:false}},
      yAxis:{type:"value",min:0,splitNumber:3,axisLabel:{fontSize:10},splitLine:{lineStyle:{color:"#e5ebf1"}}},
      series:[{...common,name:tab===1?"추정":"실적",color,data:rows.map(([t,v])=>[t,v]),lineStyle:{width:2.5},
        areaStyle:{opacity:.07},markLine:approval===undefined?undefined:{silent:true,symbol:"none",label:{show:false},lineStyle:{color:"#af5816",type:"dotted"},data:[{xAxis:approval}]}
      },...(plan?[{...common,name:"계획",color:"#64748b",data:rows.map(([t,,v])=>[t,v]),lineStyle:{type:"dashed",width:1.5}}]:[])]
    },true)
  },[tab,sample,latest,speed,arrived,color,unit,last])
  return <section className="voyage-trend" aria-label={sample.name+" 운항 추이"}>
    <div role="group" aria-label="운항 지표">{tabs.map((label,i)=><button key={label} aria-pressed={tab===i} onClick={()=>setTab(i)}>{label}</button>)}</div>
    <div className="trend-value"><b>{titles[tab]}</b><strong style={{color}}>{current} {unit}</strong></div>
    <div className="trend-plot" ref={el} aria-hidden="true"/>
    <div className="trend-key"><span style={{color}}>━ {tab===1?"추정":"실적"}</span>{tab!==1&&<span>┄ 계획</span>}<span>{date(latest)} UTC</span></div>
    {sample.approval!==undefined&&<small>┊ 계획 변경 · {date(sample.approval)} UTC</small>}
    {stale&&<small role="status">수신 지연 · 마지막 수신값 표시</small>}
  </section>
})
