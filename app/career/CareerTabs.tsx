"use client"
import {useState} from "react"

const career = [
  {
    label: "해양 서비스",
    title: "해양 서비스 기획 및 UX/UI 디자인",
    position: "서비스 기획자 · UX/UI 디자이너",
    period: "2024.05 ~ 2026.12.31",
    note: "보안상 제약이 있고 아직 서비스가 출시되지 않아 프로젝트 자료를 첨부할 수 없습니다.",
    summary: "항구 정보, 요트 대여, 선박 구매 등 해양 분야의 6개 프로젝트에 참여했습니다. 프로젝트에 따라 사용자 웹·앱과 관리자 화면을 기획하고 디자인했으며, 서비스 정책과 기능명세를 작성했습니다.",
    projects: [
      ["항구 기반 통합 서비스 플랫폼", "항구별 정보 제공, 해양 서비스 신청 및 지역 기반 서비스 연계 기획·설계"],
      ["요트비앤비", "요트 대여 서비스, 판매자 및 관리자 시스템 기획·디자인"],
      ["선박 구매 시스템", "선박 구매 업무를 온라인으로 처리하는 웹·앱 UI 디자인"],
      ["선박 에이전트 서비스", "선박 업무 신청·처리용 웹·앱과 에이전트 관리자 시스템 기획·디자인, AI를 활용해 Figma 시안을 프론트엔드로 구현"],
      ["커뮤니티 앱", "사용자 앱과 관리자 시스템의 기획·디자인부터 프론트엔드 및 Mock API 구현까지 AI 활용"],
      ["선원 전용 서비스", "선원 대상 모바일 서비스의 기획·디자인부터 프론트엔드 및 Mock API 구현까지 AI 활용"],
    ],
  },
  {
    label: "기업 업무 시스템",
    title: "기업 업무 시스템 UI 디자인",
    position: "UX/UI 디자이너",
    period: "2022.04 ~ 2023.04",
    note: "포스코의 보안 정책에 따라 프로젝트 자료를 첨부할 수 없습니다.",
    summary: "포스코의 화면설계서를 바탕으로 업무 시스템의 웹·앱 주요 화면을 디자인하고 고객사와 디자인을 협의했습니다.",
    projects: [
      ["설비관리시스템", "설비 현황 및 점검 관리를 위한 웹·앱 UI 디자인"],
      ["통합물류시스템", "글로벌 물류 현황 조회 및 관제 시스템 웹·앱 UI 디자인"],
      ["원료관리시스템", "원료 시세 조회 및 가격 예측 정보 시각화 UI 디자인"],
      ["구매관리시스템", "기업 구매 업무 관리를 위한 웹·앱 UI 디자인"],
      ["환경관리시스템", "대기배출량 및 환경관리 데이터 조회를 위한 웹·앱 UI 디자인"],
      ["사내 교육 콘텐츠", "사내 제안제도 이러닝 교육용 PPT 제작"],
    ],
  },
]



export default function CareerTabs(){
  const [active,setActive] = useState(0)
  return <div className="home inner">
    <section className="split" id="Career">
      <div>
        <h1>Career</h1>
        <div className="career-total">총 경력 <strong>3년 9개월</strong></div>
        <div role="tablist" aria-label="경력 분야">
          {career.map(({label:name},i)=>
            <button key={name} type="button" role="tab" id={"tab-"+i}
              aria-selected={active===i} aria-controls={"panel-"+i} tabIndex={active===i?0:-1}
              onClick={()=>setActive(i)}
              onKeyDown={event=>{
                const key=event.key
                if(!["ArrowLeft","ArrowRight","Home","End"].includes(key))return
                event.preventDefault()
                const next=key==="Home"?0:key==="End"?1:1-i
                setActive(next)
                document.getElementById("tab-"+next)?.focus({preventScroll:true})
              }}>
              <span>0{i+1}</span> {name}
            </button>
          )}
        </div>
      </div>
      <div>
        {career.map(({title,position,period,summary,projects,note},index)=>
          <div role="tabpanel" key={title} id={"panel-"+index} aria-labelledby={"tab-"+index} hidden={active!==index} tabIndex={0}>
            <h2 id={"career-"+index}>0{index+1}. {title}</h2>
            <div className="career-period"><strong>{position}</strong><span>재직 기간　{period}</span></div>
            <p>{summary}</p>
            <table aria-labelledby={"career-"+index}>
              <thead><tr><th scope="col">프로젝트</th><th scope="col">담당 업무</th></tr></thead>
              <tbody>{projects.map(([name,role])=>
                <tr key={name}><th scope="row">{name}</th><td>{role}</td></tr>
              )}</tbody>
            </table>
            <small className="notice">※ {note}</small>
          </div>
        )}
      </div>
    </section>
  </div>
}


