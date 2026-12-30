import Statement from "./Statement"
const icons = [
  "M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9Zm0 3h6m-5 2h4",
  "M14 12H8l-5 4V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2Zm5-4a2 2 0 0 1 2 2v11l-5-4h-6a2 2 0 0 1-2-2",
  "M14 2 4 14h7l-1 8 10-12h-7l1-8Z",
  "M3 18 10 11l4 4 7-9m-7 0h7v7"
]
const steps = [
  ["사고방식","화면을 그리기 전에 서비스의 운영 흐름부터 살핍니다.","처음에는 주어진 화면설계서를 바탕으로 UI를 디자인했습니다. 해양 서비스를 기획하면서 서비스의 목적과 사업 구조를 이해하고, 사용자의 신청부터 운영자의 처리까지 함께 설계하게 됐습니다."],
  ["협업","개발자와 기획 의도를 공유하는 방식을 바꿨습니다.","개발자에게 기획 의도를 전달하는 데 어려움을 겪은 뒤, 기획 문서와 화면설계서에 각각 어떤 내용을 어떻게 기록할지 기준을 마련했습니다."],
  ["주도성","반복되는 디자인 작업에 공통 기준을 만들었습니다.","화면마다 비슷한 작업을 반복하는 문제를 줄이기 위해 디자인 시스템을 공부하고, 자주 쓰는 화면 요소를 재사용할 수 있게 정리했습니다."],
  ["성장","직접 설계한 화면을 코드로 구현했습니다.","서비스 기획과 UX/UI 디자인을 맡으면서 AI 도구를 익혔고, 일부 프로젝트에서는 프론트엔드 구현까지 담당했습니다."]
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
