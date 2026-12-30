const crew:Record<string,[string,string]>={
  NOVA:["김도윤","이현우"],ATLAS:["정민준","최서진"],AURORA:["한지호","문재윤"],
  ORION:["박준호","윤태민"],IRIS:["오승현","강지훈"],VEGA:["이정우","서민호"]
}

export default function CrewInfo({vessel,id,mobile=false}:{vessel:string;id:number;mobile?:boolean}){
  return <section className="crew-info" aria-label={vessel+" 긴급 연락처"}>
  <div><strong>{mobile?"현재 승선자 연락처":"긴급 연락처"}</strong><small>가상 정보</small></div>
  {crew[vessel].map((name,i)=><div key={name}>
    <span>{i===0?"선장":"기관사"}</span><b>{name}</b><span>+82 10-XXXX-{1100+id*100+i+1}</span>
  </div>)}
  {mobile&&<small>선장이나 기관사가 교대하면 선박 담당자가 새 승선자의 이름과 연락처를 직접 보고해 정보를 갱신합니다.</small>}
</section>
}
