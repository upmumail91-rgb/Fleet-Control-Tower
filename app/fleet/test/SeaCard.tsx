import {useEffect,useRef,useState} from "react"
import {base} from "../../path"
import ForecastExample from "../ForecastExample"
import {date,type Point} from "./model"
import {passage,step,type Cell,type Observation,type Zone} from "./marine"

type Pick=Cell & {left:number;top:number;fixed:boolean}
export function useSeaProbe(){
  const [mapState,setMapState]=useState<"loading"|"ready"|"error">("loading")
  const [pick,set]=useState<Pick>()
  const mask=useRef<CanvasRenderingContext2D|null>(null)
  useEffect(()=>{
    const img=new Image()
    img.onload=()=>{
      const canvas=document.createElement("canvas")
      canvas.width=2600;canvas.height=2162
      const ctx=canvas.getContext("2d",{willReadFrequently:true})
      ctx?.drawImage(img,0,0,2600,2162)
      mask.current=ctx
      setMapState("ready")
    }
    img.onerror=()=>setMapState("error")
    const timeout=setTimeout(()=>setMapState(state=>state==="loading"?"error":state),15000)
    img.src=base+"/fleet-land.svg"
    return ()=>{clearTimeout(timeout);img.onload=null;img.onerror=null}
  },[])
  function probe(e:React.PointerEvent<SVGSVGElement>,ox:number,oy:number,ratio:number,fixed:boolean){
    if(!fixed&&(pick?.fixed||e.pointerType!=="mouse"))return
    const left=e.clientX,top=e.clientY,x=(left-ox)/ratio,y=(top-oy)/ratio
    if((e.target as Element).closest('[role=button]')||x< -640||x>=1960||y< -564||y>=1598||
      mask.current?.getImageData(x+640,y+564,1,1).data[3]){set(undefined);return}
    set({x:Math.floor(x/step)*step,y:Math.floor((y-40)/step)*step+40,left,top,fixed})
  }
  return {mapState,pick,select:(zone:Zone)=>set({...zone,left:0,top:0,fixed:true}),probe,clear:()=>set(undefined),leave:()=>{if(!pick?.fixed)set(undefined)}}
}

export function SeaCard({pick,zone,obs,utc,missing,now,ships,close,open}:{
  pick:Pick;zone?:Zone;obs:Observation;utc:string;missing:boolean;now:number
  ships:{name:string;history:Point[];path:Point[];p:Point;eta:number}[]
  close:()=>void;open:(i:number)=>void
}){
  const {x,y,fixed,left,top}=pick
  const region=x>=480&&x<=560&&y===520?"동중국해":"해역"
  missing=missing||!obs
  const affected=zone?ships.flatMap((ship,i)=>{
    const at=passage(zone,ship,now)
    return at===undefined?[]:[{i,at,name:ship.name}]
  }).sort((a,b)=>a.at-b.at):[]
  return <aside className={"panel sea-card "+(fixed?"pinned":"preview")} aria-label="해역 기상 정보"
    style={fixed?undefined:{left:left+290>window.innerWidth?Math.max(4,left-280):left+16,top:Math.max(6,Math.min(top+14,window.innerHeight-245))}}>
    <div className="sea-head"><b>{region} · 격자 {8+x/step}–{(y+600)/step}</b>
      <strong style={{color:missing?"#626970":zone?.color??"#167361"}}>{missing?"판단 불가":zone?zone.label+" 예보":"정상"}</strong>
      {fixed&&<button onClick={close} aria-label="해역 정보 닫기">닫기 ×</button>}</div>
    {missing?<p>기상 자료 수신 지연 · 관측 및 예보 확인 불가</p>:<>
      <div>모의 관측 · {utc} UTC</div>
      <div className="sea-values">
        <span>바람 <b>{obs.direction}풍 {obs.wind} kn</b></span>
        <span>유의파고 <b>{obs.wave} m</b></span>
        <span>해류 <b>{obs.flow} {obs.current} kn</b></span>
        <span>시정 <b>{obs.visibility} 해리</b></span>
        <span>수온 <b>{obs.temperature} °C</b></span>
      </div>
      {zone&&<>
        <b style={{color:zone.color}}>강풍·높은 파도 예보 · {date(zone.start).slice(6)}–{date(zone.end).slice(6)} UTC</b>
        {fixed?<><div>12월 27일 · 영향 예상 선박 {affected.length}척</div>
          {affected.map(a=><button className="sea-ship" key={a.name} onClick={()=>open(a.i)}>{a.name}　{a.at===now?"구역 내 운항 중":date(a.at).slice(6)+" UTC 통과 예상"}　↗</button>)}
          <ForecastExample forecasts={zone.forecasts} caption="해역 예보 · 12월 27일 14:00–22:00 UTC"/>
        </>:<div>클릭해 기관별 예보와 영향 선박 확인</div>}
      </>}
    </>}
  </aside>
}
