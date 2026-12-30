"use client"

import {useEffect,useState} from "react"
import {policies,settings} from "./policies"

export default function PolicyBrief(){
  const [open,setOpen]=useState([0])
  const all=open.length===policies.length
  useEffect(()=>{
    function followLink(){
      const id=location.hash.slice(1)
      const index=policies.findIndex(group=>"policy-"+group.id===id)
      if(index<0)return
      setOpen(current=>current.includes(index)?current:[...current,index])
      requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:"start"}))
    }
    followLink()
    window.addEventListener("hashchange",followLink)
    return ()=>window.removeEventListener("hashchange",followLink)
  },[])
  return <div className="fleet-policy policy-brief">
    <div className="policy-tools"><span>선대 관제 서비스 운영 정책안 · 수치와 설정 범위는 09에서 확인할 수 있습니다.</span><button onClick={()=>setOpen(all?[]:policies.map((_,i)=>i))}>{all?"전체 닫기":"전체 열기"}</button></div>
    {policies.map(({id,title,sections},i)=>{
      const expanded=open.includes(i)
      return <div className="policy-item" id={"policy-"+id} key={id}>
        <button className="policy-toggle" aria-expanded={expanded} aria-controls={"rules-"+id} onClick={()=>setOpen(expanded?open.filter(n=>n!==i):[...open,i])}>
          <span>{id}</span><strong>{title}</strong>
        </button>
        <div id={"rules-"+id} hidden={!expanded} className="policy-content">
          {sections.map(({heading,rules},index)=><section className="policy-section" key={heading}>
            <h3>{i+1}.{index+1} {heading}</h3>
            <ul>{rules.map(rule=><li key={rule}>{rule}</li>)}</ul>
          </section>)}
          {id==="09"&&<>
            <p><strong>설정 예시</strong>서비스 기본값과 선사 설정 범위는 모두 기획용 가상 수치입니다. 실제 운항에 적용할 기준은 선사와 운항 전문가의 검토 및 승인을 거쳐 확정합니다.</p>
            {settings.map(({title,columns,rows,note})=><div className="setting-group" key={title}>
              <h3>{title}</h3>
              <table aria-label={title}>
                <thead><tr>{columns.map(column=><th key={column} scope="col">{column}</th>)}</tr></thead>
                <tbody>{rows.map(([label,...values]:readonly string[])=><tr key={label}>
                  <th scope="row">{label}</th>
                  {values.map((value,i)=><td key={columns[i+1]} data-label={columns[i+1]}>{value}</td>)}
                </tr>)}</tbody>
              </table>
              <div className="setting-note">{note}</div>
            </div>)}
          </>}
        </div>
      </div>
    })}
  </div>
}


