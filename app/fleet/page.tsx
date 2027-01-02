import "./flow.css"

export const metadata={title:"Fleet Control Tower · 나림"}

const paths=[
  ["즉각 확인","기관 이상 보고·연료 부족 위험","선박의 이상 보고나 예상 연료 잔량을 확인합니다.","기관 이상은 점검 결과를 요청하고, 연료 부족 위험은 감속 시 예상 잔량과 도착 시각을 비교합니다."],
  ["사전 대응","항로 이탈·기상 위험·입항 지연","계획 항로와 실제 항적을 비교하고 구간별 예보와 항만 혼잡도를 확인합니다.","우회하거나 입항 시각을 조정할 때 급유 등 예정된 작업과 겹치는지 확인합니다."],
  ["개선 기회","항만 대기·연료 절감 가능성","터미널이 회신한 접안 가능 시각과 예상 도착 시각을 비교합니다.","현재 속도를 유지할 때와 감속할 때의 대기 시간, 연료 소비량, 탄소 배출량을 비교합니다."],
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
      <p className="fleet-scope">모의 선박 6척으로 기본 관제, 항로 이탈, 기상 위험 대응, 연료 부족 위험, 입항 지연, 운항 효율 개선, 선박 이상 보고 등 7개 시나리오를 구현했습니다.<br/>
        외부 API 연동과 선박 통신은 모의 데이터로 구현하고, 서비스 정책과 위험 판단 기준은 실제 운영 환경을 가정해 설계했습니다.</p>
    </section>
    <section className="flow" aria-labelledby="flow-title">
      <h2 id="flow-title">선대 관제 사용자 흐름도</h2>
      <div className="sources">
        <div>선박 장비·모바일 보고<span>운항 상태와 연료 기록은 장비에서 자동 수집하고, 연동이 어려운 항목은 선박 담당자가 정기적으로 보고합니다.</span></div>
        <div>선사 운항 관리 시스템<span>항차별 계획 항로와 기항 일정, 연료 소비 계획을 불러와 실제 운항 기록과 비교합니다.</span></div>
        <div>외부 데이터 API<span>선박 위치(AIS), 기관별 기상 예보와 항만 혼잡 지표를 조회하고 터미널·대리점의 접안 정보와 대조합니다.</span></div>
      </div>
      <div className="flow-step">관제 시스템이 출처와 측정 시각을 확인하고 UTC로 기록합니다. 화면에서는 담당자·선박·항구별 현지 시각을 구분합니다.</div>
      <div className="flow-hub">육상 운영 담당자 · 지도와 알림 센터에서 대응 우선순위 확인
        <span>선박을 선택하면 마지막 위치 수신 시각과 운항 속도, 연료 잔량을 확인할 수 있습니다. 필요할 때 작업 일정, 연료·탄소배출·속도 추이, 긴급 연락처를 펼쳐 봅니다.</span>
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
          <span>관제 웹에서 보낸 변경안이나 점검 요청에 대한 선박 모바일의 회신을 확인합니다. 수신 확인만으로는 사건을 종결하지 않습니다.</span>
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
