import "./style.css"

export const metadata = {title:"나림 · Portfolio"}
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="ko"><body>
    <header><a href="/">나림 / Portfolio</a><nav>
      {["About","Career","Skills","Project"].map(id=><a key={id} href={"/#"+id}>{id}</a>)}
    </nav></header>
    <main>{children}</main>
    <footer><a href="/">나림 · Portfolio</a><a href="#">맨 위로 ↑</a></footer>
  </body></html>
}
