const ink='#171927'
function Globe(){
  return <g fill="none"><circle r="78" fill="#cafa65"/><ellipse rx="37" ry="78"/>
  <path d="M-78 0H78M0-78V78M-66-41Q0-18 66-41M-66 41Q0 18 66 41"/></g>
}
function Terminal(){
  return <g><rect x="-94" y="-56" width="200" height="140" rx="14" fill={ink}/>
  <rect x="-104" y="-66" width="200" height="140" rx="14" fill="white"/>
  <path d="M-104-37H96"/>{[-86,-72,-58].map(x=><circle key={x} cx={x} cy="-51" r="4" fill={ink}/>)}
  <path d="M-38-6L-66 17-38 40M30-6L58 17 30 40M9-14L-15 48" strokeWidth="10" fill="none"/></g>
}
function Temple(){
  return <g fill="#fff9ea"><path d="M-96-26L0-78 96-26V-14H-96Z"/>
    <circle cy="-42" r="9" fill="#ff9269"/>
    {[-72,-24,24,72].map(x=><rect key={x} x={x-11} y="-14" width="22" height="67"/>)}
    <path d="M-94 53H94V65H105V77H-105V65H-94ZM-94 65H94"/></g>
}
export default function Art({topic}:{topic:string}){
  const hero=topic==='hero'
  const colors:Record<string,string>={Polity:'#ffbb98',Geography:'#90d9fc',History:'#ffda76',Economics:'#99e2c3'}
  return <svg aria-hidden="true" viewBox={hero?'0 0 500 430':'0 0 500 225'} style={{background:hero?'transparent':colors[topic]||'#b9afff'}} stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    {hero?<><circle cx="250" cy="213" r="195" fill="#bab0ff" stroke="none"/>
    <ellipse cx="252" cy="212" rx="254" ry="94" transform="rotate(-33 252 212)" fill="none" strokeWidth="2"/>
    <g transform="translate(300 130) rotate(19) scale(1.47)"><Globe/></g>
    <g transform="translate(156 220) rotate(-10) scale(1.26)"><Terminal/></g>
    <g transform="translate(330 302) rotate(8) scale(1.14)"><Temple/></g>
    <path fill="#ff9064" d="M86 25Q89 76 132 78Q89 81 86 131Q82 81 39 78Q82 76 86 25Z"/>
    <path d="M451 202V250M427 226H475M130 347V395M106 371H154M113 354L147 388M147 354L113 388" strokeWidth="7"/></>:
    <g transform="translate(250 112)">
      <path d="M-170-64v30m-15-15h30M170 34v30m-15-15h30"/>
      {topic==='Geography'?<g transform="rotate(22)"><Globe/></g>:topic==='Development'?<g transform="rotate(-6)"><Terminal/></g>:topic==='Economics'?<g fill="white">
        <path d="M-94 65V23H-52V65ZM-22 65V-6H20V65ZM50 65V-36H92V65Z"/>
        <path d="M-97-8L-24-52 8-39 84-84M48-84H84V-60" fill="none" strokeWidth="8"/></g>:
        topic==='History'?<g fill="#fff9ea" transform="rotate(-12)"><rect x="-65" y="-80" width="130" height="160" rx="9"/><path d="M-43-80V80M-20-40H42M-20-20H25M-20 0H40"/></g>:<Temple/>}
    </g>}
  </svg>
}
