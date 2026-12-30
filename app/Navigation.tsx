"use client"

import {usePathname} from "next/navigation"
import {useEffect,useRef,useState} from "react"
import {base} from "./path"

export default function Navigation(){
  const path=usePathname().split("/")[1]
  const active=path==="fleet"?"work":path
  const [open,setOpen]=useState(false)
  const nav=useRef<HTMLElement>(null)
  const toggle=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    if(!open)return
    const close=()=>setOpen(false)
    const outside=(event:Event)=>{
      if(!nav.current?.contains(event.target as Node))close()
    }
    const desktop=window.matchMedia("(min-width:1025px)")
    desktop.addEventListener("change",close)
    document.addEventListener("pointerdown",outside)
    document.addEventListener("focusin",outside)
    return ()=>{
      desktop.removeEventListener("change",close)
      document.removeEventListener("pointerdown",outside)
      document.removeEventListener("focusin",outside)
    }
  },[open])
  return <nav ref={nav} aria-label="주 메뉴" onKeyDown={event=>{
    if(open && event.key==="Escape"){
      setOpen(false)
      toggle.current?.focus()
    }
  }}>
    <button ref={toggle} className="menu-toggle" aria-expanded={open} aria-controls="main-links"
      aria-label={open?"메뉴 닫기":"메뉴 열기"} onClick={()=>setOpen(!open)}>
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
        <path d={open?"M5 5L19 19M19 5L5 19":"M3 5.5H21M3 12H21M3 18.5H21"}/>
      </svg>
    </button>
    <div id="main-links">
    {[["Home",""],["Projects","work"],["Career","career"],["About","about"]].map(([label,slug])=>{
      return <a key={label} href={base+"/"+(slug?slug+"/":"")}
        onClick={()=>setOpen(false)} aria-current={active===slug?"page":undefined}>{label}</a>
    })}
    </div>
  </nav>
}
