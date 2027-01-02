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
        <a className="photo" href={base+"/fleet/"} aria-label="Fleet Control Tower 프로젝트 설명 보기">
          <FleetPreview/>
        </a>
        <div>
          <p className="caption">개인 프로젝트 · 기여도 100%　/　서비스 기획 · UX 설계</p>
          <h3>Fleet Control Tower</h3><p className="period">{fleetPeriod}</p>
          <p>육상 관제 담당자가 지도에서 선박별 운항 상태를 확인하고, 항로 이탈이나 기상 위험에 대응할 수 있도록 설계했습니다. 관제 웹에서 운항 대안을 비교하고 선박 모바일로 변경안을 전달해 회신을 확인하는 과정까지 데모로 구현했습니다.</p>
          <div className="materials">
            <a href={base+"/fleet/"}>프로젝트 설명 보기 <Arrow/></a>
          </div>
        </div>
      </div>
    </section>
  </div>
}

