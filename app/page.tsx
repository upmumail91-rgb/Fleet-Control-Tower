import Arrow from "./Arrow"
import {base} from "./path"

export default function Home(){
  return <div className="home">
    <section className="intro">
      <div>
        <h1>
          <span>익숙한 방식에 질문을 던지고,</span>
          <span><span className="typing"><span aria-hidden="true">더 나은 방법</span><strong>{["더"," 나","은"," 방","법"].map(part=><span key={part}>{part}</span>)}</strong></span><span className="ending">을 찾습니다.</span></span>
        </h1>
        <p><span>주어진 역할에 머무르지 않고, </span>필요한 것을 배우며 생각을 실제 결과로 만들어갑니다.</p>
      </div>
      <nav className="guide" aria-label="포트폴리오 가이드">
        <a href={base+"/work/"}>프로젝트 소개 <Arrow/></a>
        <a href={base+"/career/"}>주요 경력 <Arrow/></a>
        <a href={base+"/about/"}>일하는 방식 <Arrow/></a>
      </nav>
    </section>
  </div>
}
