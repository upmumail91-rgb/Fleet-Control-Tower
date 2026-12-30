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
        <h3>제가 일하는 방식</h3>
        <p>저는 업무 자체에서 보람을 느끼며, 특히 미처 고려되지 않았던 부분을 발견하고 새로운 관점과 대안을 제시할 때 성취감을 느낍니다.</p>
        <p>반복되는 비효율을 쉽게 지나치지 못합니다. 개선이 필요하다면 기존 방식의 배경과 변경에 따른 비용을 고려하여 해결방안을 찾고, 필요한 지식은 직접 배우거나 동료의 전문성을 활용합니다.</p>
        <p>결과물에 대한 스스로의 기준이 높은 편입니다. 부족한 부분이 보이면 쉽게 만족하지 못하지만, 주어진 시간과 여건 안에서 가능한 최선의 결과를 만들고자 노력합니다.</p>
        <h3>제가 생각하는 좋은 서비스</h3>
        <p>처음부터 모든 기능을 갖추기보다 핵심 기능을 빠르게 구현하고, 사용자 반응과 변화하는 환경에 맞춰 발전시키는 서비스를 지향합니다.</p>
        <p>디자인에서는 시각적 완성도만큼 직관적인 사용 경험을 중요하게 생각합니다. 사용자가 불필요한 고민 없이 정보를 이해하고 원하는 목적을 달성할 수 있어야 합니다.</p>
        <p>또한 사용자뿐 아니라 운영자의 경험도 중요하게 생각합니다. 지속적으로 좋은 서비스를 제공하기 위해서는 사용 편의성과 운영 효율이 함께 고려되어야 한다고 생각합니다.</p>
        <p className="statement-outlook">앞으로도 디자인 경험과 개발에 대한 이해를 바탕으로 사용자의 편의와 사업의 목적, 실제 운영 여건을 균형 있게 고려하겠습니다.</p>
        <p><strong>익숙한 방식에도 질문을 던지고, 더 나은 방법을 찾아 실제 변화로 이어가는 기획자가 되겠습니다.</strong></p>
      </article>
      <BackToTop/>
    </dialog>
  </>
}
