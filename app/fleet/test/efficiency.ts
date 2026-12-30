import {local} from "./work"
import type {Data} from "./feeds"
type Notice=NonNullable<Data["ports"][number]["opportunity"]>
export function compareJit(info:Notice){
  const {arrival,remaining,berth,work,unitPrice}=info
  const options=[18,15,14].map((speed,i)=>{
    const eta=arrival+remaining/speed-remaining/18
    const wait=Math.round((berth-eta)*60)
    const fuel=[120,102,96][i]
    const saved=120-fuel
    const eligible=wait>=60&&(work-eta)*60>=30
    return {eta,eligible,speed:speed+" kn",arrival:local(Math.round(eta*60)/60,"부산").slice(-5),
      wait:wait<60?wait+"분":wait/60+"시간",fuel:fuel+" MT",saved:saved+" MT",
      cost:"$"+(saved*unitPrice).toLocaleString("en-US"),carbon:(fuel*3.114).toFixed(1)+" t",
      work:eta>work?"충돌":"가능"}
  })
  const rows=[["속력","speed"],["외항 도착","arrival"],["대기","wait"],["예상 소비","fuel"],["절감량","saved"],["절감액","cost"],["CO₂","carbon"],["선식 17시","work"]] as const
  return {options,rows:rows.map(([label,k])=>[label,...options.map(o=>o[k])])}
}
