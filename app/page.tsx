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
  ["사고방식","맥락을 먼저 이해합니다.","주어진 요구사항뿐 아니라 그 배경과 목적을 파악하고, 다양한 관점에서 문제와 해결방안을 검토합니다."],
  ["협업","서로의 이해를 맞춥니다.","각자의 역할과 관점을 존중하며, 문서와 시각화된 결과물을 통해 업무의 방향과 의도를 명확하게 공유합니다."],
  ["주도성","필요한 변화를 만들어갑니다.","기존의 업무 방식에 안주하지 않고 개선할 수 있는 부분을 발견하며, 더 효율적인 과정과 나은 결과를 위해 주도적으로 행동합니다."]
]

export default function Home(){
  return <div className="home">
    <section id="About">
      <div>
        <small>나림 &nbsp; / &nbsp; Product Designer & Service Planner</small>
        <h1>어제의 방식이 <br/>오늘의 최선이라고 <br/>생각하지 않습니다<em>.</em></h1>
        <p>익숙한 업무 방식에도 질문을 던지고, <br/>더 효율적인 과정과 나은 결과를 만들어가기 위해 노력합니다.</p>
        <a className="jump" href="#Project">대표 프로젝트 보기 <em>↓</em></a>
      </div>
      <Blueprint/>
    </section>
    <section id="Process">
      <h2>How I work<em>.</em></h2>
      <div className="steps">{steps.map(([label,title,body],i)=><div key={label}>
        <small>0{i+1} {label}</small><h3>{title}</h3><p>{body}</p>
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

