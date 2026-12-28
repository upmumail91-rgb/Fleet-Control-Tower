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
export default function Home(){
  return <>
    <section id="About"><small>About · 나림</small>
      <h1>복잡한 업무를 이해하고<br/>사용자의 다음 행동을 설계합니다.</h1>
      <p>서비스 기획과 UI/UX 디자인을 하는 나림입니다. 업무 시스템과 해양 서비스에서 사용자가 어떤 정보를 보고 무엇을 결정하는지 살펴보고, 그 과정을 화면으로 옮깁니다.</p>
      <a className="button" href={base+"/fleet"}>대표 프로젝트 보기 →</a>
    </section>
    {Object.entries({Career:career,Skills:skills}).map(([id,rows])=>
      <section key={id} id={id}><h2>{id}</h2>{rows.map(([title,body])=>
        <div className="row" key={title}><strong>{title}</strong><span>{body}</span></div>)}</section>)}
    <section id="Project"><h2>Project</h2>
      <a className="panel" href={base+"/fleet"}><small>개인 프로젝트 · 서비스 기획 / UX 설계</small>
      <h2>Fleet Control Tower →</h2>선박 30척의 이상 상황을 파악하고 대응 순서를 결정하는 선대 관제 시스템</a>
    </section>
  </>
}

