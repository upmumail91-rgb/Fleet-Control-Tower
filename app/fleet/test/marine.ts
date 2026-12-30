import {date,hour,length,type Point} from "./model"

export const step=80
export type Cell={x:number;y:number}
export const same=(a:Cell,b:Cell)=>a.x===b.x&&a.y===b.y
export function marineFeed(time:number,scenario:number){
  const now=hour(time),cycle=Math.floor(now)
  const zones=scenario===2&&now<10?[
    {x:480,y:520,start:2,end:10,label:"위험",color:"#bb3226",wave:4.5,wind:37},
    {x:560,y:520,start:2,end:10,label:"주의",color:"#b35a00",wave:3.2,wind:26}
  ]:[]
  const forecasts=(wave:number,wind:number)=>["ECMWF","NOAA","JMA"].map((name,i)=>{
    const variation=Math.round(3*Math.sin(cycle*(i+1)))
    return {name,wave:+(wave-[1.3,0,.7][i]+variation/10).toFixed(1),wind:wind-[10,0,6][i]+variation,
      issued:date(Math.floor(now/6)*6-(i?6:12))}
  })
  const observations:Record<string,{wind:number;direction:string;wave:number;current:number;flow:string;visibility:number;temperature:number}>={}
  for(let x=-640;x<1960;x+=step)for(let y=-600;y<1598;y+=step){
    const n=Math.abs(Math.round(100*Math.sin(x*.017+y*.013+cycle*.28)))
    observations[x+","+y]={wind:8+n%13,direction:["북","북동","동","남동","남","남서","서","북서"][n%8],
      wave:+(.6+n/60).toFixed(1),current:+(n/60+.3).toFixed(1),flow:n%2?"북동":"남서",
      visibility:4+n%8,temperature:+(15+n/12).toFixed(1)}
  }
  return {observations,zones:zones.map(z=>({...z,forecasts:forecasts(z.wave,z.wind)})),
  }
}
export type Observation=ReturnType<typeof marineFeed>["observations"][string]
export type Zone=ReturnType<typeof marineFeed>["zones"][number]

// Clip each remaining leg to the forecast cell and its validity interval.
export function passage(zone:Zone,ship:{path:Point[];history:Point[];p:Point;eta:number},now:number){
  const route=[ship.p,...ship.path.slice(ship.history.length-1)]
  const total=length(route)
  if(!total||now>=ship.eta)return
  let t=now
  for(let i=1;i<route.length;i++){
    const a=route[i-1],b=route[i],dt=length([a,b])/total*(ship.eta-now)
    if(!dt)continue
    let lo=Math.max(0,(zone.start-t)/dt),hi=Math.min(1,(zone.end-t)/dt)
    for(const k of [0,1]){
      const d=b[k]-a[k],s=(k?zone.y:zone.x)-a[k]
      if(!d){if(s>0||s+step<=0)hi=-1;continue}
      lo=Math.max(lo,Math.min(s/d,(s+step)/d))
      hi=Math.min(hi,Math.max(s/d,(s+step)/d))
    }
    if(hi>lo)return t+lo*dt
    t+=dt
  }
}
