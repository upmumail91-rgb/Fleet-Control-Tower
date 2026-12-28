export default function FleetPreview(){
  return <svg className="preview" viewBox="0 0 640 370" role="img" aria-label="선박 위치와 대응 우선순위를 표시한 관제 개념도">
    <defs><pattern id="sea" width="42" height="42" patternUnits="userSpaceOnUse">
      <path d="M42 0H0V42" stroke="#ffffff20" fill="none"/>
    </pattern></defs>
    <rect width="640" height="370" fill="#23272a"/>
    <path fill="#414649" d="M0 0H308L275 30 240 38 229 58 198 65 188 98 156 115 199 125 210 143 173 159 188 181 160 212 129 260 86 272 56 300 0 312ZM236 228l10-14-3 29-11 22-4-15ZM365 0l-11 38-23 16-6 34-21 7-10-28 14-20-1-47ZM402 0l-16 37-22 26-9 35 18-6 12-24 47-9 34-24L497 0Z"/>
    <rect width="640" height="370" fill="url(#sea)"/>
    <g fill="none" stroke="#b1bdc4" strokeDasharray="5 5">
      <path d="M170 161L230 175 274 140 360 91M270 370L284 254 230 175M103 370L188 258 178 214 230 175"/>
    </g>
    {[[205,287,13],[263,156,55],[279,309,8],[312,119,57],[215,207,-17],[147,328,30],[263,225,154],[345,304,26],[311,72,-24]].map(([x,y,r])=>
      <path key={x} transform={`translate(${x} ${y}) rotate(${r})`} d="M0 -9L6 7 0 4-6 7Z" fill="#faf9f8"/>)}
    <circle cx="230" cy="175" r="36" fill="#ff40402b" stroke="#ff5959"/>
    <circle cx="230" cy="175" r="18" fill="#cf1f1f"/>
    <path d="M230 164l7 17-7-3-7 3z" fill="white"/>
    <g fill="white" fontSize="14"><text x="23" y="32">Fleet overview</text><text x="23" y="348">30 vessels</text></g>
    <g transform="translate(377 115)">
      <rect width="239" height="223" rx="9" fill="white"/>
      <text x="20" y="35" fontWeight="700" fontSize="18">대응 우선순위</text>
      {["즉각 확인","사전 대응","개선 기회"].map((label,i)=><g key={label} transform={`translate(20 ${76+i*55})`}>
        <path d="M0 -20H199" stroke="#edeae8"/>
        <circle cx="6" cy="4" r="6" fill={["#cf1f1f","#df8820","#477e84"][i]}/>
        <text x="25" y="10" fontSize="17">{label}</text><text x="173" y="10">0{i+1}</text>
      </g>)}
    </g>
  </svg>
}
