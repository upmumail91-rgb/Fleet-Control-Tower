import {useEffect,useRef,useState} from "react"
import {base} from "../../path"
import type {Data} from "./feeds"
import {hour,trace,type Change} from "./model"

export const intervals={positions:3,equipment:10,weather:30,ports:30,plans:0}
export const labels={positions:"선박 위치",equipment:"선박 장비",weather:"해양 기상",ports:"항만 정보",plans:"선사 운항 계획"}
export const keys=Object.keys(intervals) as (keyof Data)[]
type Sample<K extends keyof Data>={data:Data[K],time:number,utc:string,feed:K}
type Snapshot={[K in keyof Data]:Sample<K>}

export function useFleet(time:number,scenario:number,change:Change|undefined,running:boolean,speed:number){
  const [snapshot,setSnapshot]=useState<Snapshot>()
  const [errors,setErrors]=useState<string[]>([])
  const [offline,setOffline]=useState(false)
  const [retry,reload]=useState(0)
  const [syncing,setSyncing]=useState(true)
  const clock=useRef({time,running,speed})
  useEffect(()=>{clock.current={time,running,speed}},[time,running,speed])
  const at=change?.at??0,option=change?.option??0
  useEffect(()=>{
    let disposed=false
    const abort=new AbortController()
    const timers:number[]=[]
    setOffline(false)
    setSyncing(true)
    setErrors([])
    async function read(feed:keyof Data,t:number){
      const params=new URLSearchParams({time:String(t),scenario:String(scenario),at:String(at),option:String(option)})
      const signal=AbortSignal.any([abort.signal,AbortSignal.timeout(8000)])
      const res=await fetch(base+"/api/fleet/"+feed+"?"+params,{signal,cache:"no-store"})
      if(!res.ok)throw Error(feed)
      const sample=await res.json()
      if(sample.feed!==feed||sample.time!==t||!sample.data)throw Error(feed)
      return sample
    }
    async function start(attempt=0){
      try{
        const samples=await Promise.all(keys.map(k=>read(k,clock.current.time)))
        if(disposed)return
        const initial=Object.fromEntries(samples.map(s=>[s.feed,s])) as Snapshot
        setSnapshot(initial)
        setSyncing(false)
        setErrors([])
        for(const k of keys){
          if(!intervals[k])continue
          let last=initial[k].time,busy=false,failures=0
          timers.push(window.setInterval(async()=>{
            const {time:t,running,speed}=clock.current
            const portUpdate=scenario===5&&k==="ports"&&last< -150&&t>=-150
            if(busy||failures>3||(!failures&&!portUpdate&&(!running||t===last||(t<900&&t-last+.001<Math.max(intervals[k],speed)))))return
            busy=true
            try{
              const sample=await read(k,t)
              if(disposed)return
              last=t
              setSnapshot(old=>({...old,[k]:sample}))
              if(failures)setErrors(old=>old.filter(x=>x!==k))
              failures=0
            }catch{
              if(disposed)return
              if(!failures)setErrors(old=>[...old,k])
              if(++failures>3)setOffline(true)
            }finally{busy=false}
          },1000))
        }
      }catch{
        if(disposed)return
        if(attempt<3)timers.push(window.setTimeout(()=>start(attempt+1),1000))
        else setErrors(["initial"])
      }
    }
    start()
    return ()=>{disposed=true;abort.abort();timers.forEach(t=>clearInterval(t))}
  },[scenario,at,option,retry])
  return {snapshot,errors,offline,syncing,retry:()=>reload(n=>n+1)}
}

// Render between position reports on the simulated track supplied by the API.
export function interpolate(sample:Snapshot["positions"],time:number){
  return sample.data.map(fix=>{
    const history=trace(fix.path,fix.offset+fix.rate*(time-sample.time))
    return {...fix,history,p:history.at(-1)!,arrived:hour(time)>=fix.eta}
  })
}
