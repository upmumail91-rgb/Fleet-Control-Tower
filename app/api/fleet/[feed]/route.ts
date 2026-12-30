import {feeds,type Sources} from "../../../fleet/test/feeds"
import {trips,hour,date} from "../../../fleet/test/model"

export async function GET(request:Request,{params}:{params:Promise<{feed:string}>}){
  const {feed}=await params
  const q=new URL(request.url).searchParams
  const time=Number(q.get("time")),scenario=Number(q.get("scenario")??-1)
  const at=Number(q.get("at")),option=Number(q.get("option"))
  const jit=scenario===5
  if(!Number.isFinite(time)||time<(jit?-153:0)||time>900||!Number.isInteger(scenario)||scenario< -1||scenario>5||
    ![0,1,2].includes(option)||!Number.isFinite(at)||(option&&(at<(jit?-150:0)||at>time))||
    (jit?option!==0&&(option!==1||at!==-150):option&&(scenario<0||scenario>3||hour(at)>=trips[scenario][3]))){
    return Response.json({error:"잘못된 모의 운항 조건"},{status:400})
  }
  const sources=feeds(time,scenario,at,option)
  if(!Object.hasOwn(sources,feed))return Response.json({error:"지원하지 않는 데이터 출처"},{status:404})
  return Response.json({feed,simulated:true,time,utc:date(hour(time)),data:sources[feed as keyof Sources]()},
    {headers:{"Cache-Control":"private, no-store"}})
}
