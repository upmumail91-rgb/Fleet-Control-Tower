"use client"

import {useEffect,useRef} from "react"
import DialogClose from "../DialogClose"
import Arrow from "../Arrow"
import BackToTop from "../BackToTop"

export default function Statement(){
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const modal=dialog.current!
    function syncDialog(){
      if(history.state?.aboutStatement){
        if(!modal.open) modal.showModal()
      }else if(modal.open){
        modal.close()
      }
    }
    syncDialog()
    window.addEventListener("popstate",syncDialog)
    return ()=>window.removeEventListener("popstate",syncDialog)
  },[])
  return <>
    <div className="line personal-statement">
      <h3 className="step-label">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8L14 2Zm0 0v6h6M8 12h8m-8 4h6"/>
        </svg>
        자기소개서
      </h3>
      <button aria-haspopup="dialog" aria-label="자기소개서 전문 보기" onClick={()=>{
        history.pushState({aboutStatement:true},"",location.href)
        dialog.current?.showModal()
        dialog.current?.scrollTo(0,0)
      }}>전문 보기 <Arrow/></button>
    </div>
    <dialog ref={dialog} className="statement" aria-labelledby="statement-title"
      onClose={()=>{
        if(history.state?.aboutStatement && !dialog.current?.open) history.back()
      }}>
      <div className="statement-bar">
        <strong>자기소개서</strong>
        <DialogClose/>
      </div>
      <article>
        <h2 id="statement-title">더 나은 방법을 고민하고,<br/>필요한 변화를 만들어왔습니다.</h2>
        <p>저는 디자인으로 커리어를 시작했습니다. 처음에는 화면 구성과 시각적 완성도에 집중했지만, 여러 프로젝트를 경험하면서 서비스가 왜 필요한지, 실제로 어떻게 쓰이고 운영되는지에 관심을 갖게 되었습니다. 그 답을 찾아가는 과정에서 요구사항 분석과 서비스 기획, 정책 설계까지 업무 범위를 넓혀왔습니다.</p>
        <h3>요구사항을 이해하고 대안을 제시합니다.</h3>
        <p>포스코 프로젝트에 참여하며 현장 담당자 및 프로젝트 PM과 직접 디자인 협의를 진행했습니다. 요구사항에 개선이 필요하다고 판단했을 때는 단순히 어려움을 전달하기보다 담당자가 원하는 의도를 파악하고, 두세 가지 대안과 각각의 장점을 제시했습니다.</p>
        <p>제안이 채택되는 경우가 많았지만, 의견이 받아들여지지 않더라도 고객사의 최종 결정을 존중했습니다. 이 경험을 통해 자신의 의견을 관철하는 것보다 상대방의 목적을 이해하고 합리적인 선택지를 제공하는 것이 중요하다는 점을 배웠습니다.</p>
        <h3>협업 과정에서 발견한 문제를 개선합니다.</h3>
        <p>현 직장에 입사한 초기에는 디자인 결과물만으로 개발팀과 소통하는 과정에서 화면 구현의 차이와 기능 해석의 오류가 반복적으로 발생했습니다. 이를 개선하기 위해 화면설계서를 도입하고, 서비스 정책 및 기능명세 문서의 작성 체계를 마련했습니다.</p>
        <p>문서를 도입하는 것만으로 모든 문제가 해결되지는 않았지만, 협업 과정에서 발생하는 문제를 바탕으로 문서를 지속적으로 보완하며 서로의 이해를 맞춰갔습니다.</p>
        <h3>필요한 기술을 배우고 업무에 적용합니다.</h3>
        <p>2026년 5월부터 Claude를 활용해 Figma 시안을 바탕으로 프로토타입을 만들기 시작했습니다. 개발팀에서 전달받은 설정에 맞춰 개발 환경을 구성하고, 화면과 주요 기능을 구현했습니다. 이후 새 프로젝트에서는 서비스 기획과 정책 정의부터 모의 API(Mock API) 제작, 프론트엔드 구현까지 맡았습니다.</p>
        <p>프로토타입을 직접 조작하며 사용 흐름을 따라가 보니 기획 단계에서 놓친 부분을 미리 발견하고 보완할 수 있었습니다. 실제로 동작하는 화면을 보며 이해관계자와 서비스의 방향을 논의하고 개발자에게 구현 의도를 더 명확히 전달했습니다. 프로토타입 제작과 검토에 드는 시간도 줄었습니다.</p>
        <h3>제가 일을 대하는 방식</h3>
        <p>저는 업무 자체에서 보람을 느끼는 편입니다. 특히 기존 논의에서 미처 고려되지 않았던 부분을 발견하고, 새로운 관점이나 대안을 제시할 때 성취감을 느낍니다.</p>
        <p>비효율적인 업무가 반복되는 상황에서는 스트레스를 많이 받는 편입니다. 그러다 보니 자연스럽게 개선할 방법을 고민하고, 필요하다면 직접 나서서 업무 방식을 바꾸기도 합니다. 다만 기존의 방식에도 나름의 이유가 있을 수 있고, 개선에 드는 비용과 시간이 더 클 수도 있기 때문에 상황과 여건을 고려해 판단합니다.</p>
        <p>문제를 해결하는 방식도 상황에 따라 다릅니다. 빠른 판단이나 협의가 필요한 사항은 즉시 질문하고, 시간적 여유가 있다면 직접 조사하고 시도하며 해결 방법을 찾습니다. 모르는 부분은 솔직하게 인정하며, 필요한 경우 다른 사람의 경험과 전문성을 적극적으로 활용합니다.</p>
        <p>결과물에 대해서는 스스로에게 다소 엄격한 편입니다. 주변에서 긍정적인 평가를 받더라도 제 눈에는 부족한 부분이 먼저 보이고, 아쉬움이 오래 남기도 합니다. 이러한 성향이 꾸준히 배우고 발전하는 계기가 되기도 하지만, 때로는 스스로에게 불필요한 부담을 주기도 합니다.</p>
        <h3>제가 생각하는 좋은 서비스</h3>
        <p>서비스를 기획할 때는 처음부터 모든 기능을 갖추는 것보다 핵심 기능을 빠르게 구현하고, 실제 사용자의 반응을 바탕으로 발전시키는 방향을 선호합니다. 검증되지 않은 기능에 많은 시간과 자원을 투입하기보다 변화하는 시장과 기술에 유연하게 대응하는 것이 중요하다고 생각하기 때문입니다.</p>
        <p>디자인에서도 시각적 완성도에 대한 욕심이 크지만, 우선하는 것은 사용자의 편의입니다. 최소한의 탐색과 판단으로 필요한 정보를 이해하고, 원하는 목적을 달성할 수 있는 경험을 만들고자 합니다.</p>
        <p>또한 서비스를 이용하는 사용자만큼 운영하는 사람의 경험도 중요하게 생각합니다. 사용자에게 편리한 기능이라도 운영 과정에서 불필요한 수작업이나 복잡한 관리 절차가 반복된다면 지속적으로 좋은 서비스를 제공하기 어렵다고 생각합니다. 기획 단계에서부터 실제 운영 환경과 업무 흐름을 함께 고려하는 이유입니다.</p>
        <p className="statement-outlook">앞으로도 디자인 경험과 개발에 대한 이해를 바탕으로 사용자의 편의와 사업의 목적, 실제 운영 여건을 균형 있게 고려하겠습니다.</p>
        <p><strong>익숙한 방식에도 질문을 던지고, 더 나은 방법을 찾아 실제 변화로 이어가는 기획자가 되겠습니다.</strong></p>
      </article>
      <BackToTop/>
    </dialog>
  </>
}
