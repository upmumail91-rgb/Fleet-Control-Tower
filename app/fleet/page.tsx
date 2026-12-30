import "./flow.css"

export const metadata={title:"Fleet Control Tower · 나림"}

const paths=[
  ["즉각 확인","선박 고장·긴급 이상 보고","보고 시각과 위치, 이상 내용과 원인을 확인합니다.","점검이나 추가 정보 요청을 검토합니다. 임의로 보류할 수 없습니다."],
  ["사전 대응","악천후·기항 일정 지연 예상","위험 구간 통과 시각과 예보를 대조하고, 항만 대기가 접안 일정에 미치는 영향을 확인합니다.","운항 조건이나 일정을 조정하거나, 다시 확인할 시각을 정합니다."],
  ["개선 기회","항만 대기·연료 절감 가능성","접안 요청 시각과 예상 대기 시간을 확인합니다.","직항과 중간 급유항 경유 시 연료 소비량, 탄소 배출량과 최종 도착 시각을 비교합니다."],
  ["정상","계획 범위 내 운항","현재 위치와 항차 계획, 최근 유효한 보고를 확인합니다.","상시 관제를 유지하고 새 보고나 상황 변화가 있으면 다시 분류합니다."]
]

export default function Fleet(){
  return <div className="fleet-detail">
    <section className="fleet-goals">
      <h2 id="goals-title">프로젝트 목표</h2>
      <table aria-labelledby="goals-title">
        <thead><tr><th scope="col">목표</th><th scope="col">설명</th></tr></thead>
        <tbody>
          <tr>
            <th scope="row">관제 업무 효율화</th>
            <td>복잡한 운항 정보를 빠르게 파악하고, 대응이 필요한 상황을 신속하게 식별할 수 있도록 지원</td>
          </tr>
          <tr>
            <th scope="row">의사결정 부담 감소</th>
            <td>담당자의 직접적인 데이터 분석 부담을 줄이고, 근거를 바탕으로 적절한 대응 방안을 판단할 수 있도록 지원</td>
          </tr>
          <tr>
            <th scope="row">선대 운영 효율 향상</th>
            <td>운항 일정, 연료 소비, 탄소배출에 미치는 영향을 종합적으로 고려하여 효율적인 운항 의사결정 지원</td>
          </tr>
        </tbody>
      </table>
    </section>
    <section className="fleet-scope" aria-labelledby="scope-title">
      <h2 id="scope-title">프로젝트 범위</h2>
      <p>본 프로젝트는 선대 관제 서비스의 핵심 업무 흐름을 검증하기 위한 개인 프로젝트입니다. 운항 현황 파악, 위험 감지, 대응안 검토 및 선박과의 정보 공유에 중점을 두고 기획했습니다.</p>
      <p>외부 API 연동과 육상 관제팀·선박 간 통신은 모의 데이터를 활용해 구현했으며, 서비스 정책과 위험 판단 기준은 실제 운영 환경을 가정해 설계했습니다.</p>
    </section>
    <section className="flow" aria-labelledby="flow-title">
      <h2 id="flow-title">선대 관제 사용자 흐름도</h2>
      <div className="sources">
        <div>선박 장비·모바일 보고<span>운항 상태와 연료 기록은 장비에서 자동 수집하고, 연동이 어려운 항목은 선박 담당자가 정기적으로 보고합니다.</span></div>
        <div>선사 운항 관리 시스템<span>항차별 계획 항로와 기항 일정, 연료 소비 계획을 불러와 실제 운항 기록과 비교합니다.</span></div>
        <div>외부 데이터 API<span>선박 위치(AIS), 기관별 기상 예보와 항만 혼잡 지표를 조회하고 터미널·대리점의 접안 정보와 대조합니다.</span></div>
      </div>
      <div className="flow-step">관제 시스템이 출처와 측정 시각을 확인하고 UTC로 기록합니다. 화면에서는 담당자·선박·항구별 현지 시각을 구분합니다.</div>
      <div className="flow-hub">육상 운영 담당자 · 지도와 업무 목록에서 우선순위 확인
        <span>지도만 볼 때도 긴급 알림은 유지합니다. 선박을 선택하면 연료 추이, 기상 구간, 이상 보고, 항만 대기 현황 중 사건에 필요한 정보를 표시합니다. 정보가 부족하면 ‘판단 불가’로 구분합니다.</span>
      </div>
      <div className="routes">
        {paths.map(([label,example,check,action],i)=>
          <div key={label} className="route">
            <h3>{label}</h3><span>{example}</span>
            <p>{check}</p><p>{action}</p>
            <b>{i===3?"↺ 계속 관제":"↓ 후속 확인"}</b>
          </div>)}
      </div>
      <div className="decision">
        <div className="flow-hub">후속 확인 대상 · 문제 해소를 뒷받침하는 보고가 있나요?
          <span>사건별 응답 상태와 다음 조치를 추적합니다. 계획 전달이나 수신 확인만으로는 종결하지 않습니다.</span>
        </div>
        <div className="outcomes">
          <div><b className="yes">YES ↓</b>해소 확인 → 해결<span>처리 이력을 남기고 미처리 목록에서 제외합니다.</span></div>
          <div><b className="no">NO ↓</b>미해결 또는 근거 부족 → 후속 확인 필요<span>최근 조치와 다음 확인 시각을 기록하고 미해결 목록에 유지합니다.</span></div>
        </div>
      </div>
      <small>AI 분석 및 추천 기능은 운항 데이터와 대응 이력이 충분히 축적되고 검증된 이후 활용할 수 있다는 가정하에 기획했으며, 본 프로젝트에서는 모의 데이터와 시나리오를 기반으로 설계했습니다.</small>
    </section>
  </div>
}
