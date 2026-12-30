"use client"
import {useState} from "react"

const career = [
  {
    title: "01. 기업 업무 시스템 UI 디자인",
    position: "UX/UI 디자이너",
    period: "2022.04 ~ 2023.04",
    note: "포스코의 보안 정책에 따라 프로젝트 자료를 첨부할 수 없습니다.",
    summary: "포스코가 제공한 화면설계서를 바탕으로 기업 업무 시스템의 웹·앱 주요 화면에 대한 키 디자인을 주로 담당했습니다. 고객사와의 디자인 협의에 참여해 디자인 의도를 설명하고 요구사항을 조율했습니다.",
    projects: [
      ["설비관리시스템", "설비 현황 및 점검 관리를 위한 웹·앱 UI 디자인"],
      ["통합물류시스템", "글로벌 물류 현황 조회 및 관제 시스템 웹·앱 UI 디자인"],
      ["원료관리시스템", "원료 시세 조회 및 가격 예측 정보 시각화 UI 디자인"],
      ["구매관리시스템", "기업 구매 업무 관리를 위한 웹·앱 UI 디자인"],
      ["환경관리시스템", "대기배출량 및 환경관리 데이터 조회를 위한 웹·앱 UI 디자인"],
      ["사내 교육 콘텐츠", "사내 제안제도 이러닝 교육용 PPT 제작"],
    ],
  },
  {
    title: "02. 해양 서비스 기획 및 UX/UI 디자인",
    position: "서비스 기획자 · UX/UI 디자이너",
    period: "2024.05 ~ 2026.12.31",
    note: "보안상 제약이 있고 아직 서비스가 출시되지 않아 프로젝트 자료를 첨부할 수 없습니다.",
    summary: "해양 B2B·B2C 서비스 기획과 UX/UI 디자인, 관리자 시스템 설계를 맡아 기능 우선순위와 개발 범위를 조율했습니다. 기능명세서를 작성하고 서비스 정책을 수립한 뒤, Confluence와 Jira 등을 활용해 정책을 프로젝트별·기능별로 정리했습니다.",
    projects: [
      ["항구 기반 통합 서비스 플랫폼", "항구별 정보 제공, 해양 서비스 신청 및 지역 기반 서비스 연계 기획·설계"],
      ["요트비앤비", "요트 대여 서비스, 판매자 및 관리자 시스템 기획·디자인"],
      ["선박 구매 시스템", "기존 구매 업무의 커머스화를 위한 웹·앱 UI 디자인"],
      ["선박 에이전트 서비스", "선박 업무 신청·처리용 웹·앱과 에이전트 관리자 시스템 기획·디자인, AI를 활용해 Figma 시안을 프론트엔드로 구현"],
      ["커뮤니티앱 서비스", "사용자 앱 및 관리자 시스템 기획·디자인, AI를 활용한 프론트엔드 및 Mock API 구현"],
      ["선원 전용 서비스", "선원 대상 모바일 서비스 기획·디자인, AI를 활용한 프론트엔드 및 Mock API 구현"],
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
          {["기업 업무 시스템","해양 서비스"].map((name,i)=>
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
            <h2 id={"career-"+index}>{title}</h2>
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


