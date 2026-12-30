import {base} from "../../path"
import {readFileSync} from "node:fs"
import {join} from "node:path"
import Markdown from "react-markdown"
import gfm from "remark-gfm"
import {notFound} from "next/navigation"
import PolicyBrief from "../PolicyBrief"
import Viewer from "../Viewer"

export const dynamicParams=false
export function generateStaticParams(){return [{slug:"screens"},{slug:"policy"},{slug:"specification"}]}


export default async function DocumentPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params
  if(slug==="screens")return <Viewer/>
  if(slug==="policy")return <PolicyBrief/>
  if(slug!=="specification")notFound()
  const source=readFileSync(join(process.cwd(),"docs","08_서비스정책_및_핵심기능명세_v0.2.md"),"utf8")
    .replace(/^# Fleet Control Tower\s*/,"")
  return <article className="fleet-policy">
    <a className="back-projects" href={base+"/fleet/policy/"}>← 서비스 정책 및 운영 기준으로 돌아가기</a>
    <Markdown remarkPlugins={[gfm]} components={{
      table:({children})=><div className="scroll"><table>{children}</table></div>,
      a:({href,children})=>href?.startsWith("https://www.figma.com/")?
        <a href={base+"/fleet/screens/"}>화면설계서</a>:<a href={href}>{children}</a>
    }}>{source}</Markdown>
  </article>
}
