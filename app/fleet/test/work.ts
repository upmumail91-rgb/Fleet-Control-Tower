import {date,trips} from "./model"

export const kinds=["급유","선원 교대·승하선","선식 공급","선용품 공급"] as const
export const local=(t:number,port:string)=>date(t+(["상하이","칭다오","가오슝"].includes(port)?8:9))
export type Job={kind:typeof kinds[number],at:number,place:string,company:string,detail:string,offshore?:boolean;atArrival?:boolean}
export const schedules:Job[][]=trips.map(([,port,,,at])=>at===null?[]:[
  {kind:"급유",at,place:port+"항 2부두",company:port+" 급유",detail:"VLSFO 150 MT · 접안 후 공급"}
])
schedules[0]=[
  {kind:"선식 공급",at:17,place:"부산 외항 정박지",company:"부산 선식",detail:"식료품 20상자 · 입항 없이 공급선 접선",offshore:true},
  {kind:"선원 교대·승하선",at:22,place:"부산항 3부두",company:"부산 선원대리점",detail:"승선 2명 / 하선 2명 · 접안 후 교대"}
]
schedules[5]=[{kind:"선용품 공급",at:26,place:"상하이항 1부두",company:"상하이 선용품",detail:"기관 필터 12개 · 접안 후 공급"}]

export function workFor(list:Job[],eta:number,extra:number,done:string[]){
  return list.map((job,index)=>{
    const key=job.place+"-"+job.kind+"-"+job.at+"-"+index
    const arrival=eta+extra-(job.offshore&&!job.atArrival?1:0)
    const complete=done.includes(key)
    return {...job,key,arrival,complete,conflict:!complete&&arrival>=job.at}
  })
}
