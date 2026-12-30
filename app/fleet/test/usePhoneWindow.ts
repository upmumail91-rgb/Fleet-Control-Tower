import {useCallback,useEffect,useRef,useState} from "react"

// Keep the same portal container when docking so reports and form drafts survive.
export function usePhoneWindow(){
  const [phone,choose]=useState(-1)
  const [host]=useState(()=>typeof document==="undefined"?null:document.createElement("div"))
  const dock=useRef<HTMLDivElement>(null)
  const popup=useRef<Window|null>(null)
  const close=useCallback(()=>{
    const win=popup.current
    popup.current=null
    if(host&&dock.current)dock.current.appendChild(host)
    if(win&&!win.closed)win.close()
    choose(-1)
  },[host])
  useEffect(()=>{
    if(host&&dock.current&&!host.parentNode)dock.current.appendChild(host)
  })
  useEffect(()=>{
    const cleanup=()=>{popup.current?.close();popup.current=null}
    window.addEventListener("pagehide",cleanup)
    return ()=>{window.removeEventListener("pagehide",cleanup);cleanup()}
  },[])
  const setPhone=useCallback((id:number)=>{
    if(id<0){close();return}
    if(popup.current&&!popup.current.closed){popup.current.focus();choose(id);return}
    if(host&&window.innerWidth>700){
      const width=410,height=Math.min(820,screen.availHeight-110,Math.max(520,outerHeight-120))
      const left=screenX+outerWidth-width-40,top=screenY+outerHeight-height-90
      const win=window.open("","_blank",`popup=yes,resizable=yes,width=${width},height=${height},left=${left},top=${top}`)
      if(win){
        popup.current=win
        const doc=win.document
        doc.title="선박 모바일 · Fleet Control Tower"
        doc.documentElement.lang="ko"
        document.querySelectorAll('link[rel="stylesheet"],style').forEach(node=>doc.head.appendChild(node.cloneNode(true)))
        doc.body.className="sim phone-window"
        doc.body.appendChild(host)
        win.addEventListener("pagehide",()=>{
          if(popup.current!==win)return
          popup.current=null
          dock.current?.appendChild(host)
          choose(-1)
        },{once:true})
        win.focus()
      }
    }
    choose(id)
  },[close,host])
  return {phone,setPhone,host,dock}
}
