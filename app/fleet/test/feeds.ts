import {date,delay,hour,movement,names,plans,ports,proposal,trips,type Change} from "./model"
import {schedules} from "./work"

export function feeds(time:number,scenario:number,at:number,option:number){
  const jit=scenario===5
  const jobs=schedules.slice()
  if(jit)jobs[3]=[{kind:"선식 공급",at:20,place:"부산 외항 정박지",company:"부산 선식",detail:"식료품 16상자 · 입항 전 공급선 접선",offshore:true,atArrival:true}]
  const changes:Record<number,Change>={}
  if(option){
    const {history}=movement(scenario,at,scenario)
    if(jit)changes[3]={at,option,route:plans[3]}
    else changes[scenario]={at,option,route:proposal(scenario,history,option)}
  }
  const forecastStep=Math.floor(time/30)
  return {
    plans:()=>({names,plans,trips,schedules:jobs,changes,jit}),
    positions:()=>names.map((name,i)=>{
      const change=changes[i],fix=movement(i,time,scenario,change)
      const rate=movement(i,time+1,scenario,change).offset-fix.offset
      const speed=jit&&i===3&&change?15:change&&i===0?(option===1?14:11):i===0?14.2:18
      return {...fix,name,rate,speed:fix.arrived?0:speed,eta:trips[i][3]+delay(change)}
    }),
    equipment:()=>names.map((name,i)=>{
      const change=changes[i],start=610+i*7,eta=trips[i][3]
      const reserve=jit&&i===3?start-(change?102:120):i===0?(change?(option===1?170:190):130):start-(change?(option===1?128:142):120)
      const elapsed=jit?-5:change?hour(at):0
      const before=jit?start:start-(i===0?480:120)*elapsed/eta
      const end=jit&&i===3?21:eta+delay(change)
      const progress=Math.max(0,Math.min(1,(hour(time)-elapsed)/(end-elapsed)))
      const fuel=Math.round(before+(reserve-before)*progress)
      return {name,fuel,reserve,consumed:start+60-fuel,carbon:+((start+60-fuel)*3.114).toFixed(1)}
    }),
    weather:()=>{
      const danger=scenario===2
      const forecasts=["ECMWF","NOAA","JMA"].map((name,i)=>{
        const variation=Math.round(3*Math.sin(forecastStep*(i+1)))
        const wave=(danger?[3.2,4.5,3.8]:[1.1,1.6,1.3])[i]+variation/10
        return {name,wave:+wave.toFixed(1),wind:(danger?[27,37,31]:[12,18,14])[i]+variation,
          issued:date(Math.floor(hour(time)/6)*6-(i?6:12))}
      })
      return {danger,forecasts}
    },
    ports:()=>Object.entries(ports).map(([name,point],i)=>{
      const waiting=[6,13,2,5,1,3][i]+Math.round(2*Math.sin(forecastStep*(i+1)))
      const status=waiting>=10?"혼잡":waiting>=5?"보통":"원활"
      const updated=jit&&name==="부산"&&time>=-150
      return {name,point,waiting,status,berth:date(updated?21:hour(time)+waiting*.5),
        opportunity:updated?{berth:21,arrival:15,work:20,remaining:360,unitPrice:600}:null}
    })
  }
}
export type Sources=ReturnType<typeof feeds>
export type Data={[K in keyof Sources]:ReturnType<Sources[K]>}

