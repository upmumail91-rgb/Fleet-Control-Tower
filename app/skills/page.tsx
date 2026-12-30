const skills = [
  ["서비스 기획","사용자 업무 분석, 서비스 정책 수립, 기능명세서 작성"],
  ["UI/UX 디자인","사용자 흐름 설계, Figma 와이어프레임, 디자인 시스템"],
  ["AI 활용","화면 프로토타입 제작과 프론트엔드 구현"]
]

export const metadata={title:"Skills · 나림"}
export default function Skills(){
  return <div className="home inner">
    <section className="split" id="Skills">
        <h1>Skills</h1><div>{skills.map(([title,body])=>
          <div className="line" key={title}><h3>{title}</h3><p>{body}</p></div>)}</div>
      </section>
  </div>
}
