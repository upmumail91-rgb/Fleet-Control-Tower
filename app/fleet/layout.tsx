import {base} from "../path"
import {fleetPeriod} from "./period"
import FleetNav from "./FleetNav"
import "./viewer.css"

export default function FleetLayout({children}:{children:React.ReactNode}){
  return <div className="fleet-shell">
    <a className="back-projects" href={base+"/work/"}>← 프로젝트 목록</a>
    <h1>Fleet Control Tower</h1>
    <div className="period"><span>개인 프로젝트 · 기여도 100%</span><span>{fleetPeriod}</span></div>
    <FleetNav/>
    {children}
    <FleetNav bottom/>
  </div>
}
