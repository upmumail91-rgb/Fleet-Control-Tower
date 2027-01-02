import {delay,hour,trips,type Change} from "./model"

export function sailingSpeed(id:number,jit:boolean,change?:Change){
  if(jit&&id===3&&change)return 15
  if(id===0)return !change?14.2:change.option===1?14:11
  return 18
}

// Simulated voyage totals. Bunkering changes inventory only, never consumption.
export function voyageSample(id:number,time:number,jit:boolean,change?:Change){
  const [,,departure,eta]=trips[id]
  const base=jit?-5:0
  const start=610+id*7
  const initialBudget=id===0?400:120
  const initialUse=id===0?480:120
  const finalUse=change?(jit?102:id===0?(change.option===1?440:420):(change.option===1?128:142)):initialUse
  const arrival=eta+delay(change)
  const end=jit&&id===3?21:arrival
  const initialEnd=jit&&id===3?21:eta
  const approval=change?hour(change.at):undefined
  const now=Math.min(hour(time),end)
  const baseline=(t:number,plan:boolean)=>{
    const prior=plan&&id===0?50:60
    if(t<=base){
      const fraction=(t-departure)/(base-departure)
      // Vary hourly use while preserving the departure and scenario-start totals.
      return prior*(plan?fraction:fraction+.038*Math.sin(4*Math.PI*fraction))
    }
    return prior+(plan?initialBudget:initialUse)*(t-base)/(initialEnd-base)
  }
  function cumulative(t:number,plan:boolean){
    if(approval===undefined||t<=approval)return baseline(t,plan)
    const before=baseline(approval,plan)
    return before+Math.max(0,60+finalUse-before)*(t-approval)/(end-approval)
  }
  const times=new Set([departure,now])
  for(let t=departure+1;t<now;t++)times.add(t)
  if(approval!==undefined&&approval<=now)times.add(approval)
  if(arrival<now)times.add(arrival)
  const history=Array.from(times).sort((a,b)=>a-b).map(t=>{
    const active=approval!==undefined&&t>=approval?change:undefined
    const speed=sailingSpeed(id,jit,active)
    const consumed=Math.round(cumulative(t,false))
    return {t,consumed,planned:+cumulative(t,true).toFixed(1),carbon:+(consumed*3.114).toFixed(1),
      speed:t>=arrival?0:t<base-.1?+(speed+.6*Math.sin((t-base)*1.3)).toFixed(1):speed,
      plannedSpeed:t>=arrival?0:id===0&&!active?14:speed}
  })
  const {consumed,carbon}=history[history.length-1]
  return {fuel:start+60-consumed,reserve:start-finalUse,consumed,carbon,history,approval}
}
