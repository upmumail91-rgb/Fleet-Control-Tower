"use client"
import {usePathname} from "next/navigation"
import {base} from "../path"

const tabs=[
  {label:"프로젝트 상세",path:"/fleet"},
  {label:"화면설계서",path:"/fleet/screens"},
  {label:"서비스 정책 및 운영 기준",path:"/fleet/policy"},
  {label:"인터랙티브 데모",path:"/fleet/test"},
]

export default function FleetNav({bottom=false}:{bottom?:boolean}){
  const current=usePathname().replace(/\/$/,"").replace(/\/fleet\/specification$/, "/fleet/policy")
  if(bottom){
    const index=tabs.findIndex(tab=>current.endsWith(tab.path))
    if(index<0) return null
    const arrow=(step:number)=>{
      const target=tabs[(index+step+tabs.length)%tabs.length]
      const name=(step<0?"이전 탭 ":"다음 탭 ")+target.label
      return <a href={base+target.path+"/"} aria-label={name} title={name}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d={step<0?"M13 4l-6 6 6 6":"M7 4l6 6-6 6"}/>
        </svg>
      </a>
    }
    return <nav className="fleet-pager" aria-label="프로젝트 탭 이동">
      {arrow(-1)}<span>{tabs[index].label}</span>{arrow(1)}
    </nav>
  }
  return <nav className="fleet-nav" aria-label="프로젝트 자료">
    {tabs.map(({label,path})=>{
      return <a key={path} href={base+path+"/"} aria-current={current.endsWith(path)?"page":undefined}>{label}</a>
    })}
  </nav>
}
