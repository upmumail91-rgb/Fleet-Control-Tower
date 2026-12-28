import {base} from "../path"
const figma="https://www.figma.com/design/pfQUSsiKFHAHbIUQIGfswt/Untitled?node-id="
export const metadata={title:"Fleet Control Tower · 나림"}
export default function Fleet(){
  return <>
    <section><a href={base+"/#Project"}>← 프로젝트 목록</a>
      <h1>Fleet Control Tower</h1>
      <p>선대 운영 관제 및 AI 의사결정 지원 시스템</p>
      <small>개인 B2B 콘셉트 프로젝트 · 서비스 기획 / UX 설계</small>
    </section>
    <section><h2>프로젝트 기획 요약</h2>
      <h3>30척 중 어떤 선박부터 확인해야 할까?</h3>
      <p>아시아 정기 항로를 담당하는 육상 운영팀은 24시간 교대로 선박 30척을 관리합니다. 선박의 현재 위치만으로는 어떤 문제가 긴급한지, 이전 근무자가 어디까지 처리했는지 판단하기 어렵습니다.</p>
      <h3>사건의 긴급도와 처리 상태를 분리했습니다.</h3>
      <p>지도에는 선박별 미해결 사건 중 우선순위가 가장 높은 사건을 표시합니다. 알림을 읽어도 사건은 미처리 목록에 남아 다음 근무자가 이어서 확인할 수 있습니다.</p>
      <h3>항만 혼잡을 예로 들면</h3>
      <p>접안 대기가 예상되면 감속으로 연료를 절감할 여지가 있는지 비교합니다. 다음 기항 일정까지 늦어질 위험이 있다면 사전 대응 대상으로 검토합니다. 육상 담당자가 변경안을 확정하면 선박 담당자가 계획을 확인하고 운항 정보를 보고합니다.</p>
      <p>위험 탐지와 AI 예측은 모의 사례입니다. 실제 운항이나 장비 제어에 사용하는 서비스는 아닙니다.</p>
    </section>
    <section id="docs"><h2>설계 자료</h2>
      {Object.entries({"화면설계서":"/fleet/screens","서비스 정책 및 핵심 기능명세 v0.2":"/fleet/policy","선대 관제와 우선순위별 대응":figma+"51-2","항만 혼잡과 운항 효율 개선":figma+"41-2","전체 와이어프레임":figma+"0-1"}).map(([label,url])=>
      <a className="resource" key={url} href={url.startsWith("/") ? base+url : url} target={url.startsWith("https")?"_blank":undefined} rel="noopener noreferrer">{label}<span>{url.startsWith("https")?"Figma ↗":"읽기 →"}</span></a>)}
    </section>
  </>
}

