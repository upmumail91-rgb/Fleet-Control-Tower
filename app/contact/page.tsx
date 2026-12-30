"use client"
import {useEffect} from "react"
import {base} from "../path"

export default function Contact(){
  const url=base+"/about/"
  useEffect(()=>{window.location.replace(url)},[url])
  return <a href={url}>About으로 이동</a>
}
