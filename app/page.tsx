import {base} from "./path"
const career = [
  ["기업 업무 시스템 구축","원료 시세 조회, 설비 관리, 대기배출량 관리와 글로벌 물류 관제 화면을 디자인했습니다."],
  ["해양 서비스 구축","요트 대여 및 해양 B2B 서비스를 기획하고 디자인했습니다. AI 도구를 활용해 프론트엔드 구현에도 참여했습니다."]
]
const skills = [
  ["서비스 기획","사용자 업무 분석, 서비스 정책 수립, 기능명세서 작성"],
  ["UI/UX 디자인","사용자 흐름 설계, Figma 와이어프레임, 디자인 시스템"],
  ["AI 활용","화면 프로토타입 제작과 프론트엔드 구현"]
]
import Blueprint from "./Blueprint"
import FleetPreview from "./FleetPreview"

const steps = [
  ["업무를 관찰합니다","담당자가 어떤 정보를 보고 무엇을 판단하는지, 다음 사람에게 어떤 일을 넘기는지 정리합니다."],
  ["판단 기준을 세웁니다","먼저 확인할 정보와 예외 상황을 구분하고, 화면이 바뀌는 조건을 정의합니다."],
  ["화면으로 검토합니다","와이어프레임과 프로토타입으로 업무를 따라가며 다음 행동이 분명한지 확인합니다."]
]

export default function Home(){
  return <div className="home">
    <section id="About">
      <div>
        <small>나림 &nbsp; / &nbsp; Product Designer & Service Planner</small>
        <h1>복잡한 업무를<br/>명확한 경험으로<br/>설계합니다<em>.</em></h1>
        <p>기업 업무 시스템과 해양 서비스를 기획하고 디자인하는 나림입니다. <br/>사용자가 필요한 정보를 찾고 다음 행동을 결정하는 과정을 설계합니다.</p>
        <a className="jump" href="#Project">대표 프로젝트 보기 <em>↓</em></a>
      </div>
      <Blueprint/>
    </section>
    <section id="Process">
      <h2>How I work<em>.</em></h2>
      <div className="steps">{steps.map(([title,body],i)=><div key={title}>
        <small>0{i+1}</small><h3>{title}</h3><p>{body}</p>
      </div>)}</div>
    </section>
    <section id="Project">
      <h2>Selected work<em>.</em></h2>
      <a className="feature" href={base+"/fleet/"}>
        <figure><FleetPreview/><figcaption>선대 관제 개념도 · 모의 데이터</figcaption></figure>
        <div><small>개인 프로젝트 &nbsp; / &nbsp; 서비스 기획 · UX 설계</small>
        <h3>Fleet Control Tower</h3>
        <p>선박 30척 중 어떤 배를 먼저 확인해야 할까요? 관제 담당자가 이상 상황을 파악하고 다음 근무자에게 미해결 사건을 넘기는 흐름을 설계했습니다.</p>
        <span className="jump">프로젝트 살펴보기 <em>↗</em></span></div>
      </a>
    </section>
    {Object.entries({Career:career,Skills:skills}).map(([id,rows])=>
      <section className="resume" key={id} id={id}><h2>{id}<em>.</em></h2><div>{rows.map(([title,body])=>
        <div className="row" key={title}><strong>{title}</strong><span>{body}</span></div>)}</div></section>)}
    <section id="Contact" className="resume"><h2>Contact<em>.</em></h2>
      <a className="jump" href="https://github.com/upmumail91-rgb">GitHub · upmumail91-rgb <em>↗</em></a>
    </section>
  </div>
}

