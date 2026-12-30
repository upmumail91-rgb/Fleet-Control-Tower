export default function DialogClose(){
  return <button className="dialog-close" onClick={event=>event.currentTarget.closest("dialog")?.close()}>닫기
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M3 3L15 15M15 3L3 15"/>
    </svg>
  </button>
}
