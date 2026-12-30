import Statement from "./Statement"
const icons = [
  "M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9Zm0 3h6m-5 2h4",
  "M14 12H8l-5 4V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2Zm5-4a2 2 0 0 1 2 2v11l-5-4h-6a2 2 0 0 1-2-2",
  "M14 2 4 14h7l-1 8 10-12h-7l1-8Z",
  "M3 18 10 11l4 4 7-9m-7 0h7v7"
]
const steps = [
  ["사고방식","요구사항을 넘어 서비스 전체를 바라보게 되었습니다.","주어진 화면을 디자인하는 것만으로는 서비스의 목적과 운영 과정까지 고려하기 어렵다는 것을 깨달았습니다. 이후 사업 구조와 이해관계자의 요구사항을 함께 검토하며, 사용자의 이용 과정부터 운영자의 업무 처리까지 연결하여 설계할 수 있게 되었습니다."],
  ["협업","서로 다른 해석을 줄이기 위한 공통의 기준을 마련했습니다.","디자인만으로 개발팀과 소통하는 과정에서 기획 의도와 구현 결과에 차이가 발생했습니다. 이를 개선하기 위해 화면설계서, 서비스 정책 및 기능명세의 작성 체계를 마련하고 지속적으로 보완하여 협업 과정에서 참조할 수 있는 공통 기준을 만들었습니다."],
  ["주도성","요구사항을 반영하는 것에서 서비스의 방향을 제안하는 역할로 변화했습니다.","프로젝트의 기능이 지속적으로 확대되면서 개발과 검증이 늦어지는 상황을 경험했습니다. 이후 모든 요구사항을 반영하기보다 기능의 필요성, 구현 가능성, 운영 및 확장성을 검토하고, 초기 필수 기능과 후속 개선 기능을 구분하여 제안하기 시작했습니다. 이를 통해 이해관계자와 개발 범위 및 우선순위를 주도적으로 조율할 수 있었습니다."],
  ["성장","디자인에서 구현까지, 업무의 가능성을 넓혔습니다.","정적인 디자인만으로 서비스의 동작과 기획 의도를 전달하는 데 한계를 느꼈습니다. AI를 보조 도구로 활용해 서비스 기획부터 모의 API 및 프론트엔드 구현까지 업무 범위를 확장했으며, 이를 통해 이해관계자와의 소통을 개선하고 프로토타입 제작 및 검토 시간을 단축했습니다."]
]

export const metadata={title:"About · 나림"}
export default function About(){
  return <div className="home inner">
    <section className="split" id="About">
      <h1>About</h1>
      <div>
        <p className="bio">일하며 마주한 문제들이<br/>제가 일하는 방식을 바꿔 왔습니다.</p>
        <div id="Process">{steps.map(([label,title,body],index)=><div className="line" key={label}>
          <h3 className="step-label">
            <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d={icons[index]}/>
            </svg>
            {label}
          </h3><div><strong>{title}</strong><p>{body}</p></div>
        </div>)}
          <Statement/>
        </div>
      </div>
    </section>
  </div>
}
