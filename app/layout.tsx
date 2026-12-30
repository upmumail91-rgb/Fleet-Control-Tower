import Navigation from "./Navigation"
import BackToTop from "./BackToTop"
import "pretendard/dist/web/variable/pretendardvariable.css"
import {base} from "./path"
import "./style.css"

export const metadata = {title:"나림 · Portfolio"}
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="ko"><body id="Home">
    <header><a href={base+"/"} className="logo" title="Product Design" aria-label="Product Design 홈">Product Design</a><Navigation/></header>
    <main>{children}</main>
    <footer><a href={base+"/"}>나림 · Portfolio</a></footer>
    <BackToTop/>
  </body></html>
}
