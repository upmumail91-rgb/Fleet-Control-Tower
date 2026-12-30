export type Point=[number,number]
export type Change={at:number;route:Point[];option:number}
export const ports:Record<string,Point>={"상하이":[362,506],"부산":[648,329],"칭다오":[301,283],"오사카":[885,354],"요코하마":[1067,308],"가오슝":[292,912]}
export const names=["NOVA","ATLAS","AURORA","ORION","IRIS","VEGA"]
export const events=[
  ["연료 부족 위험","계획 대비 연료 소비 +20%","연료 잔량과 도착 예상 잔량을 확인하세요."],
  ["항로 이탈","계획 항로 이탈 지속","선박 보고 · 기상 회피를 위해 일시 우회 중입니다."],
  ["항로상 기상 위험","예정 항로에 악천후 예상","동중국해 통과 구간에 높은 파도가 예상됩니다."],
  ["입항 지연 위험","부산항 접안 일정 지연","접안 대기로 도착 일정에 영향이 예상됩니다."],
  ["선박 이상 보고","기관 냉각 계통 점검 요청","선박 담당자가 이상을 보고했습니다. 점검 결과를 기다려 주세요."]
]

export const plans:Point[][]=[
  [ports.상하이,[418,523],[556,463],[624,401],ports.부산],
  [ports.칭다오,[365,338],[430,395],[505,449],[605,419],[631,374],ports.부산],
  [ports.가오슝,[346,773],[421,652],[520,562],[605,468],[624,400],ports.부산],
  [ports.요코하마,[1095,432],[1010,523],[859,543],[682,536],[605,471],[624,400],ports.부산],
  [ports.부산,[631,404],[596,502],[480,558],ports.상하이],
  [ports.오사카,[895,458],[805,648],[650,710],[472,591],ports.상하이]
]
export function distance(a:Point,b:Point){return Math.hypot(b[0]-a[0],b[1]-a[1])}
export function length(line:Point[]){return line.slice(1).reduce((sum,p,i)=>sum+distance(line[i],p),0)}
export function trace(line:Point[],d:number){
  const points=[line[0]]
  for(let i=1;i<line.length;i++){
    const [x,y]=line[i-1],next=line[i],n=distance(line[i-1],next)
    if(d<n){points.push([x+(next[0]-x)*d/n,y+(next[1]-y)*d/n]);break}
    points.push(next);d-=n
  }
  return points
}

export const scenarios=[
  {id:-1,title:"기본 관제",task:"지도에서 여러 선박을 선택하고 운항 정보와 스케줄을 비교해 보세요."},
  {id:1,title:"항로 이탈",task:"ATLAS의 실제 항적과 계획 항로를 비교하고 이탈 사유를 확인하세요."},
  {id:2,title:"기상 위험 대응",task:"AURORA의 항로상 예보를 비교하고 우회안을 적용한 뒤 급유 일정을 확인하세요."},
  {id:0,title:"연료 부족 위험",task:"NOVA의 감속안을 비교하고 승인 전후에 선식 공급과 선원 교대 일정이 어떻게 바뀌는지 확인하세요."},
  {id:3,title:"입항 지연",task:"ORION의 부산항 혼잡 알림을 확인하고 입항 일정을 조정하세요."},
  {id:3,efficiency:true,title:"운항 효율 개선",task:"부산항 접안 정보가 도착하면 ORION의 감속안을 비교하세요. 선박 모바일에서 수신을 확인한 뒤 관제에서 승인해 보세요."},
  {id:4,title:"선박 이상 보고",task:"IRIS의 기관 이상 보고를 확인하고 점검 결과를 요청하세요."}
]
export const trips=[
  ["상하이","부산",-10,18,null],
  ["칭다오","부산",-7,21,null],
  ["가오슝","부산",-20,24,27],
  ["요코하마","부산",-17,15,null],
  ["부산","상하이",-8,22,28],
  ["오사카","상하이",-18,23,null]
] as const
export const delay=(c?:Change)=>c?(c.option===1?4:10):0
export const hour=(t:number)=>t/30
export const date=(hours:number)=>new Date(Date.UTC(2026,11,27,12,0,Math.floor(hours*3600))).toISOString().slice(5,16).replace("-",".").replace("T"," ")
export function movement(id:number,t:number,scenario:number,change?:Change){
  const plan=plans[id],depart=trips[id][2],eta=trips[id][3]
  let path=plan,offset=length(plan)*(hour(t)-depart)/(eta-depart)
  if(id===1&&scenario===1){
    path=[plan[0],[355,325],[350,379],[470,460],...plan.slice(3)]
    offset=length(path)*(hour(t)-depart)/(eta-depart)
  }
  if(change&&scenario===5&&id===3){
    const start=length(plan)*(hour(change.at)-depart)/(eta-depart)
    offset=start+(length(plan)-start)*(hour(t)-hour(change.at))/(eta+delay(change)-hour(change.at))
  }else if(change){
    path=change.route
    const before=length(path.slice(0,-3))
    offset=before+(length(path)-before)*(hour(t)-hour(change.at))/(eta+delay(change)-hour(change.at))
  }
  const history=trace(path,offset),p=history[history.length-1]
  const sample=(d:number)=>trace(path,Math.max(0,d)).slice(-1)[0]
  const a=sample(offset-8),b=sample(offset+8)
  return {p,history,path,offset,angle:Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,arrived:hour(t)>=eta+delay(change)}
}
export function proposal(id:number,history:Point[],option:number):Point[]{
  const [x,y]=history[history.length-1]
  const end=plans[id].slice(-1)[0]
  const via:Point=id===2 ? (option===1?[419,487]:[399,436]) : id===1 ? (option===1?[500,448]:[478,494]) : id===3 ? [option===1?725:750,option===1?532:600] : [Math.min(x+65,597),Math.min(y,485)-(option===1?12:40)]
  return [...history,via,[624,400],end]
}
