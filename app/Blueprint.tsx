export default function Blueprint(){
  const corners=[[44,223],[260,105],[476,223],[260,341]]
  return <svg className="drawing" viewBox="0 0 520 490" aria-hidden="true">
    <defs>
      <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="4" r=".9" fill="#cec9c4"/>
      </pattern>
      <pattern id="mesh" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M24 0H0V24" fill="none" stroke="#aaa5a1"/>
      </pattern>
      <rect id="sheet" x="-158" y="-158" width="316" height="316" rx="18"/>
      <g id="cross"><path d="M-6 0H6M0-6V6" stroke="#78716d"/></g>
    </defs>
    <rect x="4" y="36" width="512" height="416" fill="url(#dots)"/>
    {[[20,52],[500,52],[20,436],[500,436]].map(([x,y])=><use key={x+'-'+y} href="#cross" x={x} y={y}/>)}
    <g stroke="#a49e99" strokeDasharray="4 5" fill="none">
      {corners.map(([x,y])=><path key={x+'-'+y} d={`M${x} ${y-70}v185`}/>)}
    </g>
    <g transform="translate(260 330) matrix(.71 .39 -.71 .39 0 0)" stroke="currentColor" strokeWidth="1.6">
      <use href="#sheet" fill="#302d2a" transform="translate(8 8)"/>
      <use href="#sheet" fill="#f4f2f0"/>
      <use href="#sheet" fill="url(#mesh)"/>
    </g>
    <g transform="translate(260 248) matrix(.71 .39 -.71 .39 0 0)">
      <use href="#sheet" fill="#981515" transform="translate(8 8)"/>
      <use href="#sheet" fill="var(--accent)"/>
      <g stroke="#fff" fill="none" strokeWidth="1.5">
        <rect x="-134" y="-134" width="268" height="268" rx="6"/>
        <path d="M-68 -134V134M-134 66H134M-134 100H134M68 -134V134" strokeDasharray="5 5"/>
        <circle r="108"/><circle r="78"/>
      </g>
    </g>
    <g className="sheet">
      <g transform="translate(260 162) matrix(.71 .39 -.71 .39 0 0)" stroke="currentColor" strokeWidth="1.8" fill="#fff">
        <use href="#sheet" fill="#d8d5d2" transform="translate(8 8)"/>
        <use href="#sheet"/>
        <path d="M-158 -112H158M-94 -112V158"/>
        {[-132,-113,-94].map(x=><circle key={x} cx={x} cy="-135" r="5" fill={x===-132?'var(--accent)':'currentColor'} stroke="none"/>)}
        <rect x="-72" y="-89" width="208" height="123" rx="6" fill="#f4f2f0"/>
        <path d="M-72 -89L136 34M-72 34L136 -89" stroke="#aaa5a1"/>
        <path d="M-72 61H104M-72 79H54" strokeWidth="8"/>
        <rect x="-72" y="103" width="100" height="30" rx="15" fill="var(--accent)" stroke="none"/>
        {[-74,-34,6].map(y=><rect key={y} x="-139" y={y} width="25" height="24" rx="4" fill={y===-74?'currentColor':'none'}/>)}
      </g>
      <path d="M321 142l93 57-44 9 25 48-23 12-25-49-30 34z" fill="#252321" stroke="white" strokeWidth="4" strokeLinejoin="round"/>
      <path d="M302 137l-19 -7m29 -9-7 -20m26 22 12-16" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round"/>
    </g>
  </svg>
}
