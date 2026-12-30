"use client"

import {useEffect,useRef,useState} from "react"

export default function BackToTop(){
  const button=useRef<HTMLButtonElement>(null)
  const [visible,setVisible]=useState(false)
  useEffect(()=>{
    const dialog=button.current?.closest("dialog")
    const target=dialog ?? window
    function update(){
      setVisible((dialog?.scrollTop ?? window.scrollY)>24)
    }
    update()
    target.addEventListener("scroll",update,{passive:true})
    return ()=>target.removeEventListener("scroll",update)
  },[])
  return <button ref={button} hidden={!visible} type="button" className="back-top"
    aria-label="맨 위로" title="맨 위로" onClick={event=>{
      const dialog=event.currentTarget.closest("dialog")
      const first=dialog?.querySelector("button") ?? document.querySelector<HTMLElement>("header .logo")
      first?.focus({preventScroll:true})
      const target=dialog ?? window
      target.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})
    }}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20V5m-7 7 7-7 7 7"/>
    </svg>
  </button>
}
