const ink='#103c40', skin='#eda779', coral='#ff633f', teal='#009c87'
export function Figure(){
 return <svg viewBox="0 0 460 360" aria-hidden="true" fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
 <circle cx="230" cy="176" r="151" fill="#bcebdd" stroke="none"/>
 <path d="M25 333H435" strokeWidth="2"/>
 {[115,345].map(x=><g key={x}>
 {Array.from({length:12},(_,i)=><path key={i} d={`M${x} 255v-76`} transform={`rotate(${i*30} ${x} 255)`} strokeWidth="1" opacity=".38"/>)}
 <circle cx={x} cy="255" r="76"/><circle cx={x} cy="255" r="68" strokeWidth="2" stroke="white"/></g>)}
 <path d="M186 163L254 156 218 212" stroke="#ad6952" strokeWidth="22"/>
 <path d="M217 212l27 6" strokeWidth="14"/>
 <path d="M115 255L191 190 210 263 115 255M191 190L313 197 210 263M305 172L345 255" stroke={teal}/>
 <path d="M191 190L182 168M161 169h45M306 175h36l9 15-12 9" />
 <circle cx="210" cy="263" r="18" strokeWidth="5"/><path d="M210 304V223" strokeWidth="5"/>
 <path d="M215 133Q240 99 264 95L278 71" stroke={skin} strokeWidth="22"/>
 <path d="M185 165Q198 123 260 98" stroke={coral} strokeWidth="48"/>
 <path d="M187 158L183 169 213 211" strokeWidth="39"/>
 <path d="M221 224L225 231 206 300" stroke={skin} strokeWidth="21"/>
 <path d="M205 296l18 11h10" strokeWidth="14"/>
 <path d="M264 95L283 149 337 175" stroke={skin} strokeWidth="17"/>
 <path d="M264 95L274 125" stroke="#db452d" strokeWidth="26"/>
 <path d="M273 54L303 48 311 76 295 85 275 72Z" fill={skin} stroke={skin}/>
 <path d="M263 60Q253 24 293 29Q312 30 321 52Z" fill={ink}/>
 <path d="M270 44l15 -6m7 4 7 -2" stroke="white" strokeWidth="4"/>
 <path d="M294 64l15 -2"/>
</svg>}
