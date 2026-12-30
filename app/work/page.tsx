import {fleetPeriod} from "../fleet/period"
import FleetPreview from "../FleetPreview"
import Arrow from "../Arrow"
import {base} from "../path"

export const metadata={title:"Projects · 나림"}
export default function Projects(){
  return <div className="home inner">
    <section id="Project">
      <h1>Projects</h1>
      <div className="case">
        <a className="photo" href={base+"/fleet/"} target="_blank" rel="noopener noreferrer" aria-label="Fleet Control Tower 상세 보기 (새 탭)">
          <FleetPreview/>
        </a>
        <div>
          <p className="caption">개인 프로젝트 · 기여도 100%　/　서비스 기획 · UX 설계</p>
          <h3>Fleet Control Tower</h3><p className="period">{fleetPeriod}</p>
          <p>선대의 운항 현황을 통합적으로 파악하고, 이상 상황에 대한 대응부터 운항 계획 조정까지 지원하는 관제 시스템입니다. 운항 안정성과 운영 효율, 연료 및 환경 성과 개선을 목표로 설계했습니다.</p>
          <div className="materials">
            <a href={base+"/fleet/"} target="_blank" rel="noopener noreferrer">프로젝트 상세 <Arrow/></a>
            <a href={base+"/fleet/screens/"}>화면설계서 <Arrow/></a>
            <a href={base+"/fleet/policy/"}>서비스 정책 <Arrow/></a>
          </div>
        </div>
      </div>
    </section>
  </div>
}

