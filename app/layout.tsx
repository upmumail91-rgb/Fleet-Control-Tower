import Navigation from "./Navigation"
import BackToTop from "./BackToTop"
import "pretendard/dist/web/variable/pretendardvariable.css"
import {base} from "./path"
import "./style.css"

export const metadata = {title:"나림 · Portfolio"}
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="ko"><body id="Home">
    <header><a href={base+"/"} className="logo" aria-label="서비스 기획자 · UX/UI 디자이너 홈">서비스 기획자 · UX/UI 디자이너</a><Navigation/></header>
    <main>{children}</main>
    <footer><a href={base+"/"}>나림 · Portfolio</a></footer>
    <BackToTop/>
  </body></html>
}
