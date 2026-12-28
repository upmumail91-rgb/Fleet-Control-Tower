import "@fontsource-variable/inter/index.css"
import "pretendard/dist/web/variable/pretendardvariable.css"
import {base} from "./path"
import "./style.css"

export const metadata = {title:"나림 · Portfolio"}
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="ko"><body>
    <header><a href={base+"/"}>나림 / Portfolio</a><nav>
      {["About","Career","Skills","Project"].map(id=><a key={id} href={base+"/#"+id}>{id}</a>)}
    </nav></header>
    <main>{children}</main>
    <footer><a href={base+"/"}>나림 · Portfolio</a><a href="#">맨 위로 ↑</a></footer>
  </body></html>
}


