import {base} from "../../path"
import {readFileSync} from "node:fs"
import {join} from "node:path"
import Markdown from "react-markdown"
import gfm from "remark-gfm"
import {notFound} from "next/navigation"

const files = {
  screens:"07_화면설계서_Fleet_Control_Tower.md",
  policy:"08_서비스정책_및_핵심기능명세_v0.2.md"
}
export const dynamicParams=false
export function generateStaticParams(){return Object.keys(files).map(slug=>({slug}))}
export default async function DocumentPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params
  if(slug!=="screens" && slug!=="policy") notFound()
  const source=readFileSync(join(process.cwd(),"docs",files[slug]),"utf8")
  return <article><a href={base+"/fleet#docs"}>← 설계 자료</a>
    <Markdown remarkPlugins={[gfm]} components={{table:({children})=><div className="scroll"><table>{children}</table></div>}}>{source}</Markdown>
    <a href={base+"/fleet#docs"}>← 설계 자료</a></article>
}

