// A purpose-drawn optical assembly. Ellipses are projected around a common axis.
// No WebGL, textures, external fonts, or timer are required to inspect the layers.
const tau=Math.PI*2, k=.516;
const n=v=>Math.round(v*100)/100;
const pt=(a,r,x=0)=>[n(x+k*r*Math.cos(a)),n(r*Math.sin(a))].join(' ');
const path=(d,f,s='#172e48',w=.9,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${extra}/>`;
const url=id=>'url(#mb-'+id+')';
function circle(x,r){
  const a=n(k*r);
  return `M${x} ${-r}a${a} ${r} 0 1 1 0 ${r*2}a${a} ${r} 0 1 1 0 ${-r*2}z`;
}
function ring(x,r,i,f,s='#1a314c',w=.85){
  return path(circle(x,r)+(i>0?circle(x,i):''),f,s,w,'fill-rule="evenodd"');
}
function side(x,r,l,fill){
  const a=n(k*r);
  return path(`M${x-l} ${-r}h${l}a${a} ${r} 0 0 0 0 ${r*2}h${-l}a${a} ${r} 0 0 1 0 ${-r*2}Z`,fill);
}
function inside(x,r,l){
  const a=n(k*r);
  return path(`M${x-l} ${-r}h${l}a${a} ${r} 0 0 1 0 ${r*2}h${-l}a${a} ${r} 0 0 0 0 ${-r*2}Z`,url('inner'));
}
function barrel(x,R,r,w,material='steel',face='face'){
  return ring(x-w,R,r,url('inner'))+inside(x,r,w)+side(x,R,w,url(material))+ring(x,R,r,url(face))+ring(x,R-2,R-2.6,'#ffffffa8','none')+ring(x,r+1,r,'#102037','none');
}
function knurl(x,r,w,count=105,color='#142337'){
  let d='',h='';
  for(let j=1;j<count;j++){
    let a=Math.PI*.5+Math.PI*j/count;
    d+=`M${pt(a,r,x)}h-${w}`;
    h+=`M${pt(a+.011,r,x-.46)}h-${w-1}`;
  }
  return path(d,'none',color,1.17)+path(h,'none','#ffffff69',.66);
}
function ticks(r,count,thick,col){
  let d='';
  for(let i=0;i<count;i++){
    const a=tau*i/count;
    d+=`M${pt(a,r)}L${pt(a,r-(i%5===0?thick:thick*.48))}`;
  }
  return path(d,'none',col,.78);
}
function bolts(r,count=6){
  return Array.from({length:count},(_,j)=>{
    const a=(j+.32)*tau/count;
    return `<g transform="translate(${pt(a,r)}) scale(${k} 1) rotate(${j*57})"><circle r="4.3" fill="#26374c"/><circle cx="-.2" cy="-.45" r="3.36" fill="#becbd9"/><path d="M-2.6 0h5.2" stroke="#364b65" stroke-width="1.4"/></g>`;
  }).join('');
}
function glass(x,r){
  return `<g transform="translate(${x} 0)">`+side(0,r,10,url('rim'))+ring(0,r,0,url('glass'),'#1b5482',1.5)+ring(0,r-2,r-3,'#98e2ff','#75ccfa',.45)
  +`<g transform="scale(${n(k*r/80)} ${n(r/80)})"><path d="M-75 -5Q-65 -69 6 -75Q-24 -67 -29 -32Q-48 -15 -75 -5" fill="#e8ffff" opacity=".4"/><path d="M-59 45Q1 87 63 33Q12 110 -59 45" fill="#46d4ff" opacity=".66"/><ellipse rx="18" ry="9" transform="translate(-24 -54) rotate(-24)" fill="white" opacity=".75"/><circle r="62" fill="none" stroke="#ddfbff" opacity=".45"/><circle r="48" fill="none" stroke="#081842" stroke-width="1.25"/><path d="M20 -63Q56 -46 62 -17" fill="none" stroke="#dce9ff" stroke-width="3" opacity=".75"/></g></g>`;
}
function iris(){
  let o=barrel(0,99,79,12,'copper','brass');
  o+=ring(0,81,27,'#142133')+bolts(91,9);
  for(let i=0;i<9;i++){
    const a=tau*i/9,b=a+tau/9;
    o+=path(`M${pt(a,79)}Q${pt(a+.24,38)} ${pt(a+1.22,27)}L${pt(b+1.22,27)}Q${pt(b+.24,38)} ${pt(b,79)}A${n(79*k)} 79 0 0 0 ${pt(a,79)}Z`, ['#4b5d73','#718096','#35455e','#253850'][i%4],'#162638',1);
  }
  return o+ring(0,85,84.4,'#ffe9bd','#8f622e',.44);
}
function engraving(){
  let o='';
  for(let i=0;i<9;i++){
    let a=(.61+i*.097)*Math.PI;
    o+=`<g transform="translate(${pt(a,111,-32)}) rotate(90)"><text fill="#f7faff" font-size="8.5" font-family="monospace" text-anchor="middle" font-weight="bold">${['∞','30','15','10','7','5','3','2','1'][i]}</text></g>`;
  }
  return o;
}
function parts(){
 return [
   barrel(0,89,54,30,'steel','face')+knurl(-9,89,14,50,'#334b62')+barrel(2,94,59,7)+bolts(78)+ring(2,68,64,'#dba76a'),
   barrel(-25,103,68,28,'navy','black')+knurl(-31,103,16)+barrel(-17,108,68,9)+side(-15,106,3,url('copper'))+barrel(0,101,73,15,'navy','black')+ticks(96,110,9,'#d9e9fe')+ring(0,79,76,'#738596'),
   iris(),glass(0,83),
   barrel(-41,110,91,22,'navy','black')+knurl(-43,110,18,100)+barrel(-19,111,91,22,'navy','black')+engraving()+side(-19,112,3,url('copper'))+barrel(0,115,88,18,'navy','black')+knurl(-2,115,14,125)+ticks(111,114,7,'#dce4ef')+ring(0,99,97,'#8e9fab'),
   barrel(0,92,82,8,'steel','black')+glass(4,82)+ring(4,86,82,'#152d52')+ring(4,89,87,'#95b5ce'),
   barrel(0,112,91,9,'steel','black')+ring(0,108,107,'#bdcad6')+ring(0,96,94,'#be9053')+bolts(101,6)
 ];
}
const layout=[[-199,-132],[-116,-72],[-48,-54],[14,-36],[111,33],[161,48],[224,65]];
function grad(id,colors,face=false){
  return `<linearGradient id="mb-${id}" x2="${face?'90%':'0%'}" y2="100%">`+colors.split(' ').map((v,i,a)=>`<stop offset="${n(i/(a.length-1))}" stop-color="#${v}"/>`).join('')+'</linearGradient>';
}
export function artwork(){
  const defs=grad('steel','6d7d91 d8e0eb ffffff a4b2c3 7b8999 95a7b8 344c68')+grad('navy','091628 32455a 51647b 243549 131d2f 233349 0b1624')+
    grad('black','45586f 1f2e41 101e2d 32445a',true)+grad('face','f5fcff 9dabb8 c0cbd7 8192ac',true)+
    grad('brass','ffe1a3 f8b65c e7983a 966334',true)+grad('inner','0f1b35 445873 091424')+
    grad('copper','c48434 ffe7a5 dd9837 90521b eda845 70481e')+grad('rim','cee7fc 7a9cec 2759ac 1c347a 62c8ff')+
    '<radialGradient id="mb-glass" cx=".39" cy=".34" r=".72"><stop stop-color="#203887"/><stop offset=".42" stop-color="#071733"/><stop offset=".68" stop-color="#1649ab"/><stop offset=".84" stop-color="#418ade"/><stop offset="1" stop-color="#152031"/></radialGradient>';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 460" class="lens" fill="none" aria-hidden="true"><defs>${defs}</defs>
  <g transform="translate(318 227) rotate(31)">
    <path d="M-358 0H360 M-302 -111H300 M-300 111H304" stroke="#476d98" opacity=".4" stroke-dasharray="5 5"/>
    <g stroke="#738faa" opacity=".65" stroke-width=".8"><path d="M-294 -64V64 M295 -64V64 M-302 -8L-286 8M287 -8L303 8"/></g>
    ${parts().map((p,i)=>`<g data-pos="${layout[i]}" transform="translate(${layout[i][0]} 0)">${p}</g>`).join('')}
  </g>
  <g class="leaders" stroke="#375780" stroke-width="1" stroke-linejoin="round">
    <path d="M214 31H262L271 126 M475 81H415L370 159 M83 362H190L244 294"/>
    <g fill="#f9fbff" stroke-width="1.75"><circle cx="271" cy="126" r="3"/><circle cx="370" cy="159" r="3"/><circle cx="244" cy="294" r="3"/></g>
    <g stroke="none" fill="#405c7c" font-family="monospace" font-size="13"><text x="215" y="23">01</text><text x="451" y="73">02</text><text x="84" y="353">03</text></g>
  </g>
  </svg>`;
}
