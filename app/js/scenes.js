/* غِراس — المشاهد المرسومة (SVG) */
(function(){
const NS='http://www.w3.org/2000/svg';
let UID=0;
function el(tag, attrs, parent){ const e=document.createElementNS(NS,tag); if(attrs) for(const k in attrs) e.setAttribute(k,attrs[k]); if(parent) parent.appendChild(e); return e; }
function rng(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function lin(defs,id,stops,x2=0,y2=1){ const g=el('linearGradient',{id,x1:0,y1:0,x2,y2},defs); stops.forEach(s=>el('stop',{offset:s[0],'stop-color':s[1],'stop-opacity':s[2]??1},g)); return g; }
function rad(defs,id,stops,cx=.5,cy=.5,r=.5){ const g=el('radialGradient',{id,cx,cy,r},defs); stops.forEach(s=>el('stop',{offset:s[0],'stop-color':s[1],'stop-opacity':s[2]??1},g)); return g; }
function restart(node,cls){ node.classList.remove(cls); void node.getBoundingClientRect(); node.classList.add(cls); }
function burst(parent,x,y,color,n=8,dist=26,r=2.4){
  for(let i=0;i<n;i++){ const a=(i/n)*Math.PI*2+Math.random()*.5, d=dist*(.6+Math.random()*.6);
    const c=el('circle',{cx:x,cy:y,r:r*(.6+Math.random()*.7),fill:color,class:'burstP'},parent);
    c.style.setProperty('--dx',(Math.cos(a)*d).toFixed(1)+'px'); c.style.setProperty('--dy',(Math.sin(a)*d).toFixed(1)+'px');
    setTimeout(()=>c.remove(),900);
  }
}
function setup(svg,vb,mode){ svg.innerHTML=''; svg.setAttribute('viewBox',vb||'0 0 360 300'); svg.setAttribute('preserveAspectRatio','xMidYMid '+(mode||'slice')); const P='s'+(++UID)+'_'; return {defs:el('defs',{},svg),P}; }
const u = (P,id)=>`url(#${P}${id})`;
function us(g,y1=0,y2=300){ g.setAttribute('gradientUnits','userSpaceOnUse'); g.setAttribute('x1',0); g.setAttribute('x2',0); g.setAttribute('y1',y1); g.setAttribute('y2',y2); return g; }
function bg(svg,fill){ return el('rect',{x:-400,y:-500,width:1160,height:1400,fill},svg); }

/* ================= PALM ================= */
function palmSymbol(defs,P){
  lin(defs,P+'trunk',[[0,'#A27648'],[.5,'#8A6239'],[1,'#6A4826']],1,0);
  lin(defs,P+'leafA',[[0,'#3E9A5E'],[1,'#22663D']]);
  lin(defs,P+'leafB',[[0,'#5DB477'],[1,'#2E7D4C']]);
  const s=el('g',{id:P+'palm'},defs);
  el('ellipse',{cx:1,cy:0,rx:15,ry:3,fill:'#2A3A1C',opacity:.18},s);
  el('path',{d:'M-4,0 C-3,-30 -1,-62 3,-96 L9,-96 C6,-62 5,-30 5,0 Z',fill:`url(#${P}trunk)`},s);
  for(let i=1;i<10;i++){ const y=-i*9.6, x=-3+i*0.62; el('path',{d:`M${x},${y} l4.5,-2.6 l4.5,2.6`,stroke:'#5C3C1E','stroke-width':1.1,fill:'none',opacity:.55},s); }
  const L=(d,f)=>el('path',{d,fill:f},s);
  // back fronds
  L('M6,-98 C-10,-112 -30,-110 -46,-92 C-30,-102 -12,-102 6,-95Z',`url(#${P}leafA)`);
  L('M6,-98 C22,-114 42,-112 58,-92 C42,-102 24,-102 6,-95Z',`url(#${P}leafA)`);
  L('M6,-99 C2,-118 -10,-128 -24,-130 C-12,-122 -4,-112 4,-97Z',`url(#${P}leafB)`);
  L('M6,-99 C12,-120 24,-130 40,-128 C26,-120 16,-110 8,-97Z',`url(#${P}leafB)`);
  // drooping fronds
  L('M6,-97 C-14,-100 -32,-88 -40,-64 C-28,-82 -12,-90 6,-93Z',`url(#${P}leafA)`);
  L('M6,-97 C26,-100 44,-88 50,-62 C38,-82 22,-90 6,-93Z',`url(#${P}leafA)`);
  L('M6,-96 C-4,-90 -14,-78 -18,-60 C-10,-74 -2,-84 6,-92Z',`url(#${P}leafB)`);
  L('M6,-96 C16,-90 26,-78 30,-60 C22,-74 14,-84 6,-92Z',`url(#${P}leafB)`);
  // midribs
  ['M6,-97 C-12,-106 -28,-104 -44,-93','M6,-97 C22,-108 40,-106 56,-93','M6,-96 C-12,-96 -28,-84 -38,-66','M6,-96 C24,-96 40,-84 48,-64'].forEach(d=>el('path',{d,stroke:'#9AD8A6','stroke-width':.9,fill:'none',opacity:.55},s));
  // dates
  [[-1,-88],[3,-85],[7,-88],[11,-86],[2,-80],[8,-81],[5,-76]].forEach(([x,y])=>el('circle',{cx:x,cy:y,r:2.9,fill:'#C2702B',stroke:'#8E4A16','stroke-width':.6},s));
  return P+'palm';
}

/* ================= FARM ================= */
function farm(svg, W=360, H=300){
  const {defs,P}=setup(svg,`0 0 ${W} ${H}`);
  lin(defs,P+'sky',[[0,'#BFDDF0'],[.7,'#E9F1F0'],[1,'#F7EFDC']]);
  lin(defs,P+'gr',[[0,'#D5E3B0'],[.5,'#B5D38E'],[1,'#8DBC6C']]);
  lin(defs,P+'riv',[[0,'#D8F0F8'],[1,'#7CC3E3']]);
  rad(defs,P+'sun',[[0,'#FFF8DD'],[1,'#FFF8DD',0]]);
  const palmId=palmSymbol(defs,P);
  const hz=H*0.36;
  el('rect',{width:W,height:hz+6,fill:u(P,'sky')},svg);
  el('circle',{cx:W*.82,cy:hz*.42,r:62,fill:u(P,'sun')},svg);
  el('circle',{cx:W*.82,cy:hz*.42,r:17,fill:'#FFF5D2'},svg);
  // clouds
  const cl=el('g',{class:'drift'},svg);
  [[W*.18,hz*.3,1],[W*.55,hz*.18,.8],[W*.95,hz*.4,.7]].forEach(([x,y,s])=>{ const g=el('g',{transform:`translate(${x},${y}) scale(${s})`,opacity:.9},cl); [[0,0,18,7],[14,-5,14,8],[-14,-2,12,6],[26,1,10,5]].forEach(([a,b,rx,ry])=>el('ellipse',{cx:a,cy:b,rx,ry,fill:'#FFFFFF'},g)); });
  // hills
  el('path',{d:`M0,${hz} Q${W*.18},${hz-24} ${W*.36},${hz-6} T${W*.7},${hz-14} T${W},${hz-6} V${hz+8} H0Z`,fill:'#B8D3A2',opacity:.75},svg);
  el('path',{d:`M0,${hz+4} Q${W*.25},${hz-10} ${W*.5},${hz+2} T${W},${hz} V${hz+10} H0Z`,fill:'#A9CB8F',opacity:.8},svg);
  el('rect',{x:0,y:hz+4,width:W,height:H-hz,fill:u(P,'gr')},svg);
  // river
  const cx=y=>W*.56+W*.1*Math.sin((y-hz)/(H*.18))-(y-hz)*.24, w=y=>2+(y-hz)*.14;
  let Lp=[],Rp=[],C=[];
  for(let y=hz+4;y<=H+6;y+=5){ Lp.push(`${(cx(y)-w(y)/2).toFixed(1)},${y}`); Rp.unshift(`${(cx(y)+w(y)/2).toFixed(1)},${y}`); C.push(`${cx(y).toFixed(1)},${y}`); }
  el('polygon',{points:Lp.concat(Rp).join(' '),fill:u(P,'riv')},svg);
  el('polyline',{points:C.join(' '),fill:'none',stroke:'#FFFFFF','stroke-width':1.4,opacity:.7,'stroke-dasharray':'6 14',class:'flow'},svg);
  // grass tufts
  const r=rng(77);
  for(let i=0;i<26;i++){ const y=hz+12+r()*(H-hz-16), x=r()*W; if(Math.abs(x-cx(y))<w(y)/2+6) continue; const s=.5+(y-hz)/(H-hz);
    el('path',{d:`M${x},${y} l${-2*s},${-6*s} M${x},${y} l0,${-8*s} M${x},${y} l${2*s},${-6*s}`,stroke:'#6FA552','stroke-width':1.1,'stroke-linecap':'round'},svg); }
  // birds
  const birds=el('g',{class:'birds'},svg);
  [[W*.3,hz*.45],[W*.36,hz*.38],[W*.42,hz*.5]].forEach(([x,y])=>el('path',{d:`M${x-5},${y} q2.5,-3 5,0 q2.5,-3 5,0`,stroke:'#5B6B73','stroke-width':1.1,fill:'none'},birds));
  const palms=el('g',{},svg), fx=el('g',{},svg);
  const F={svg,palms,fx,palmId,hz,H,W,cx,w,count:0};
  F.pos=function(i){ const rr=rng(i*7919+13);
    for(let k=0;k<14;k++){ const y=hz+8+Math.pow(rr(),.85)*(H-hz-12), x=8+rr()*(W-16), s=.13+((y-hz)/(H-hz))*.6;
      if(Math.abs(x-cx(y))>w(y)/2+22*s) return {x,y,s}; }
    return {x:20,y:H-12,s:.5}; };
  F.set=function(n,animate){ n=Math.min(n,650);
    while(F.count>n){ const last=palms.querySelector(`[data-i="${F.count-1}"]`); if(last) last.remove(); F.count--; }
    while(F.count<n){ const i=F.count,p=F.pos(i);
      const g=el('g',{transform:`translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) scale(${p.s.toFixed(3)})`,'data-y':p.y,'data-i':i});
      const inner=el('g',{},g); el('use',{href:'#'+palmId},inner);
      if(animate){ inner.classList.add('grow'); setTimeout(()=>burst(fx,p.x,p.y-100*p.s,'#FFE7A0',7,18*Math.max(p.s,.6)+8,2),350); }
      let before=null; for(const c of palms.children){ if(+c.dataset.y>p.y){before=c;break;} }
      palms.insertBefore(g,before); F.count++; }
  };
  return F;
}

/* ================= SCENES ================= */
const S={};

S.farm = function(svg){ const F=farm(svg,360,300); return { update(n,goal,tap,ctx){ F.set(ctx.total,tap); } }; };

S.hisn = function(svg){
  const {defs,P}=setup(svg,null,'meet');
  us(lin(defs,P+'n',[[0,'#121A3A'],[.7,'#2C3B74'],[1,'#4B5C98']]),-60,270);
  us(lin(defs,P+'d',[[0,'#86B7E6'],[.7,'#F6D9A8'],[1,'#F9E7C4']]),-60,270);
  rad(defs,P+'dome',[[0,'#FFE3A3',.5],[1,'#FFE3A3',0]],.5,1,.75);
  rad(defs,P+'glow',[[0,'#FFD27A',.9],[1,'#FFD27A',0]]);
  bg(svg,u(P,'n'));
  const day=el('rect',{x:-400,y:-500,width:1160,height:1400,fill:u(P,'d'),opacity:0,class:'fadeA'},svg);
  const r=rng(3), stars=el('g',{class:'fadeA'},svg);
  for(let i=0;i<46;i++) el('circle',{cx:r()*360,cy:r()*200,r:.5+r()*1.3,fill:'#FFFFFF',class:'twinkle',style:`animation-delay:${(r()*3).toFixed(2)}s`},stars);
  el('circle',{cx:300,cy:52,r:13,fill:'#F5EFD8'},stars); el('circle',{cx:306,cy:47,r:12,fill:'#1A2450'},stars);
  const cx=180,cy=262,R=146;
  const domeFill=el('path',{d:`M${cx-R},${cy} A${R},${R} 0 0 1 ${cx+R},${cy}Z`,fill:u(P,'dome'),opacity:0,class:'fadeA'},svg);
  const pulse=el('circle',{cx,cy,r:R,fill:'none',stroke:'#FFE3A3','stroke-width':2,opacity:0},svg);
  // hills
  el('path',{d:'M0,264 Q90,246 180,256 T760,252 V900 H-400 V258Z',fill:'#1E3527'},svg);
  el('path',{d:'M0,276 Q120,266 220,274 T760,270 V900 H-400 V272Z',fill:'#17291E'},svg);
  // house
  const h=el('g',{},svg);
  el('rect',{x:160,y:224,width:40,height:34,rx:2,fill:'#F1E4C6'},h);
  el('path',{d:'M153,227 L180,203 L207,227Z',fill:'#9C5A35'},h);
  el('rect',{x:175,y:240,width:10,height:18,rx:1,fill:'#6D4428'},h);
  const w1=el('rect',{x:164,y:232,width:8,height:8,fill:'#FFD27A'},h), w2=el('rect',{x:188,y:232,width:8,height:8,fill:'#FFD27A'},h);
  el('circle',{cx:180,cy:236,r:40,fill:u(P,'glow'),opacity:.35},h);
  const segs=[],mid=[];
  for(let i=0;i<100;i++){ const a1=Math.PI-(i/100)*Math.PI, a2=Math.PI-((i+.8)/100)*Math.PI;
    const x1=cx+R*Math.cos(a1),y1=cy-R*Math.sin(a1),x2=cx+R*Math.cos(a2),y2=cy-R*Math.sin(a2);
    segs.push(el('path',{d:`M${x1.toFixed(1)},${y1.toFixed(1)} A${R},${R} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)}`,stroke:'#FFFFFF',opacity:.14,'stroke-width':11,fill:'none',class:'seg'},svg));
    mid.push([(x1+x2)/2,(y1+y2)/2]); }
  const ray=el('line',{x1:180,y1:214,x2:180,y2:120,stroke:'#FFE3A3','stroke-width':2.5,'stroke-linecap':'round',opacity:0},svg);
  const fx=el('g',{},svg);
  return { update(n,goal,tap){ const p=Math.min(1,n/100);
    segs.forEach((s,i)=>{ const on=n>i; s.setAttribute('stroke',on?'#FFD27A':'#FFFFFF'); s.setAttribute('opacity',on?1:.14); s.classList.toggle('lit',on); });
    domeFill.setAttribute('opacity',n>=100?1:p*.4); day.setAttribute('opacity',p*.85); stars.setAttribute('opacity',1-p*.85);
    if(tap&&n>0&&n<=100){ const [x,y]=mid[n-1]; ray.setAttribute('x2',x); ray.setAttribute('y2',y); restart(ray,'flash'); burst(fx,x,y,'#FFE3A3',6,14,1.8); }
    if(tap&&n===100){ restart(pulse,'ring'); }
  }};
};

function heartPts(cx,cy,k){ const pts=[]; for(let t=0;t<Math.PI*2;t+=.04){ const x=16*Math.pow(Math.sin(t),3), y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t); pts.push([cx+x*k, cy-y*k]); } return pts; }
function inPoly(x,y,p){ let c=false; for(let i=0,j=p.length-1;i<p.length;j=i++){ const [xi,yi]=p[i],[xj,yj]=p[j]; if(((yi>y)!=(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi)) c=!c; } return c; }
S.heart = function(svg){
  const {defs,P}=setup(svg);
  lin(defs,P+'b0',[[0,'#2A2130'],[1,'#3E3047']]); lin(defs,P+'b1',[[0,'#FFF4EC'],[1,'#FFE0E4']]);
  lin(defs,P+'h',[[0,'#E86A78'],[.6,'#C33B4E'],[1,'#8E2236']],.3,1); rad(defs,P+'g',[[0,'#FFE7B0'],[1,'#FFE7B0',0]]);
  lin(defs,P+'sh',[[0,'#FFFFFF',0],[.5,'#FFFFFF',.75],[1,'#FFFFFF',0]],1,0);
  el('rect',{width:360,height:300,fill:u(P,'b0')},svg);
  const light=el('rect',{width:360,height:300,fill:u(P,'b1'),opacity:0,class:'fadeA'},svg);
  const glow=el('circle',{cx:180,cy:150,r:200,fill:u(P,'g'),opacity:0,class:'fadeA'},svg);
  const pts=heartPts(180,150,8.2), poly=pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ');
  const cp=el('clipPath',{id:P+'clip'},defs); el('polygon',{points:poly},cp);
  const heart=el('g',{},svg);
  el('polygon',{points:poly,fill:u(P,'h'),stroke:'#7A1C2E','stroke-width':2.5},heart);
  const inner=el('g',{'clip-path':u(P,'clip')},heart);
  el('ellipse',{cx:140,cy:98,rx:30,ry:16,fill:'#FFFFFF',opacity:.18,transform:'rotate(-32 140 98)'},inner);
  const r=rng(42), spots=[];
  while(spots.length<32){ const x=60+r()*240, y=60+r()*190, rr=4+r()*10;
    if(!inPoly(x,y,pts)||!inPoly(x+rr+2,y,pts)||!inPoly(x-rr-2,y,pts)||!inPoly(x,y+rr+2,pts)||!inPoly(x,y-rr-2,pts)) continue;
    spots.push({e:el('ellipse',{cx:x.toFixed(1),cy:y.toFixed(1),rx:rr.toFixed(1),ry:(rr*(.7+r()*.4)).toFixed(1),fill:'#160E12',class:'fadeT'},inner),x,y,gone:false}); }
  const sheen=el('rect',{x:-120,y:0,width:90,height:300,fill:u(P,'sh'),opacity:0,transform:'skewX(-18)'},inner);
  const fx=el('g',{},svg);
  const spark=el('g',{opacity:0,class:'fadeA'},svg);
  [[70,70],[300,80],[52,200],[312,210],[180,36],[250,270],[110,268]].forEach(([x,y],i)=>el('path',{d:`M${x},${y-9} L${x+2.6},${y-2.6} L${x+9},${y} L${x+2.6},${y+2.6} L${x},${y+9} L${x-2.6},${y+2.6} L${x-9},${y} L${x-2.6},${y-2.6}Z`,fill:'#FFC95C',class:'twinkle',style:`animation-delay:${i*.3}s`},spark));
  return { update(n,goal,tap){ const t=goal||100, p=Math.min(1,n/t);
    spots.forEach((s,i)=>{ const g=n>=(i+1)*t/spots.length; if(g&&!s.gone&&tap) burst(fx,s.x,s.y,'#FFD27A',7,18,1.8); s.gone=g; s.e.classList.toggle('gone',g); });
    light.setAttribute('opacity',p*.9); glow.setAttribute('opacity',p); spark.setAttribute('opacity',n>=t?1:0);
    if(tap) restart(heart,'pulse');
    if(tap&&n===t){ sheen.setAttribute('opacity',1); restart(sheen,'sheen'); }
  }};
};

S.sea = function(svg){
  const {defs,P}=setup(svg);
  lin(defs,P+'sk',[[0,'#9CCDEB'],[1,'#EAF5FA']]); lin(defs,P+'dp',[[0,'#2C7DAA'],[1,'#0B3350']]); lin(defs,P+'cl',[[0,'#62D2D9'],[1,'#178BAA']]);
  rad(defs,P+'sun',[[0,'#FFF7D6'],[1,'#FFF7D6',0]]);
  el('rect',{width:360,height:120,fill:u(P,'sk')},svg);
  el('circle',{cx:80,cy:62,r:48,fill:u(P,'sun')},svg); el('circle',{cx:80,cy:62,r:15,fill:'#FFF5CF'},svg);
  el('rect',{y:110,width:360,height:190,fill:u(P,'dp')},svg);
  const clear=el('rect',{y:110,width:360,height:190,fill:u(P,'cl'),opacity:0,class:'fadeA'},svg);
  const wv=(y,amp,op,cls)=>{ let d=`M-360,${y}`; for(let x=-360;x<720;x+=60) d+=` q15,${-amp} 30,0 t30,0`; d+=` V300 H-360Z`; return el('path',{d,fill:'#FFFFFF',opacity:op,class:cls},svg); };
  wv(122,4,.08,'wavex slow'); wv(170,5,.06,'wavex'); wv(230,6,.05,'wavex slow');
  const ref=el('g',{opacity:.5},svg); for(let i=0;i<6;i++) el('rect',{x:68+((i*7)%14),y:122+i*12,width:24-i*3,height:2,rx:1,fill:'#FFF5CF',class:'twinkle',style:`animation-delay:${i*.2}s`},ref);
  const r=rng(7), foam=[];
  for(let i=0;i<44;i++){ const x=8+r()*344, y=118+Math.pow(r(),.9)*176, s=.55+r()*1.05; const g=el('g',{class:'fadeT'},svg);
    for(let k=0;k<4;k++) el('ellipse',{cx:(x+(r()-.5)*24*s).toFixed(1),cy:(y+(r()-.5)*7*s).toFixed(1),rx:((7+r()*9)*s).toFixed(1),ry:((3.5+r()*3)*s).toFixed(1),fill:'#FFFFFF',opacity:.9},g);
    foam.push({g,x,y,gone:false}); }
  const sweep=el('path',{d:'M-60,300 C-30,190 30,190 60,300Z',fill:'#E8FCFF',opacity:0},svg);
  const fx=el('g',{},svg);
  const sp=el('g',{opacity:0,class:'fadeA'},svg); for(let i=0;i<16;i++){ const x=14+i*22,y=140+(i%5)*30; el('path',{d:`M${x},${y-6} L${x+2},${y} L${x},${y+6} L${x-2},${y}Z`,fill:'#FFFFFF',class:'twinkle',style:`animation-delay:${i*.15}s`},sp); }
  return { update(n,goal,tap){ const t=goal||100,p=Math.min(1,n/t);
    foam.forEach((f,i)=>{ const g=n>=(i+1)*t/foam.length; if(g&&!f.gone&&tap) burst(fx,f.x,f.y,'#FFFFFF',8,16,2); f.gone=g; f.g.classList.toggle('gone',g); });
    clear.setAttribute('opacity',p); sp.setAttribute('opacity',n>=t?1:0);
    if(tap){ sweep.setAttribute('opacity',.45); restart(sweep,'sweep'); }
  }};
};

S.salat = function(svg){
  const {defs,P}=setup(svg);
  lin(defs,P+'ds',[[0,'#E8C68C'],[1,'#F4E2BE']]); lin(defs,P+'rs',[[0,'#79848F'],[1,'#C5C8C2']]); lin(defs,P+'ls',[[0,'#FFF0BE'],[1,'#FFF9E8']]);
  lin(defs,P+'dry',[[0,'#D9B57B'],[1,'#B88A52']]); rad(defs,P+'grn',[[0,'#86C95F'],[.8,'#4FA44E'],[1,'#4FA44E',0]]);
  const f=el('filter',{id:P+'soft',x:'-20%',y:'-20%',width:'140%',height:'140%'},defs); el('feGaussianBlur',{stdDeviation:5},f);
  const cp=el('clipPath',{id:P+'gc'},defs); el('rect',{y:150,width:360,height:150},cp);
  el('rect',{width:360,height:160,fill:u(P,'ds')},svg);
  const rsky=el('rect',{width:360,height:160,fill:u(P,'rs'),opacity:0,class:'fadeA'},svg);
  const lsky=el('rect',{width:360,height:160,fill:u(P,'ls'),opacity:0,class:'fadeA'},svg);
  const sun=el('circle',{cx:290,cy:50,r:16,fill:'#FFF2C9',class:'fadeA'},svg);
  const clouds=el('g',{opacity:0,class:'fadeA'},svg);
  [[60,40],[170,28],[280,46]].forEach(([x,y])=>{ [[0,0,26,11],[20,-6,20,12],[-20,-2,18,9]].forEach(([a,b,rx,ry])=>el('ellipse',{cx:x+a,cy:y+b,rx,ry,fill:'#9AA3AC'},clouds)); });
  el('path',{d:'M0,152 Q60,128 130,146 T250,138 T360,150 V165 H0Z',fill:'#CDAA77'},svg);
  el('rect',{y:155,width:360,height:145,fill:u(P,'dry')},svg);
  const r=rng(11);
  for(let i=0;i<24;i++){ const x=r()*360,y=172+r()*124; el('path',{d:`M${x.toFixed(0)},${y.toFixed(0)} l${((r()-.5)*36).toFixed(0)},${(r()*12).toFixed(0)} l${((r()-.5)*26).toFixed(0)},${(r()*10).toFixed(0)}`,stroke:'#8A6235','stroke-width':1.1,fill:'none',opacity:.55},svg); }
  const green=el('circle',{cx:180,cy:236,r:0,fill:u(P,'grn'),filter:u(P,'soft'),'clip-path':u(P,'gc'),class:'growR'},svg);
  const river=el('path',{d:'M180,248 C166,272 206,284 186,300 L208,300 C220,282 192,272 196,250Z',fill:'#74C4E8',opacity:0,class:'fadeA'},svg);
  const flowers=el('g',{opacity:0,class:'fadeA'},svg);
  for(let i=0;i<22;i++){ const x=40+r()*280,y=196+r()*96; if(Math.abs(x-188)<20&&y>246) continue; el('circle',{cx:x.toFixed(0),cy:y.toFixed(0),r:(1.6+r()*1.4).toFixed(1),fill:['#FFFFFF','#FFD45C','#F49AB2','#B9A3F0'][i%4]},flowers); }
  const trees=[];
  [[40,196,.9],[322,190,.8],[86,262,1.2],[294,268,1.25],[132,178,.6],[236,176,.6],[22,292,1.4],[346,296,1.4]].forEach(([x,y,s],i)=>{
    const g=el('g',{transform:`translate(${x},${y}) scale(${s})`},svg);
    el('path',{d:'M0,0 L0,-36 M0,-20 L-11,-31 M0,-27 L9,-40 M0,-12 L8,-20',stroke:'#7A5230','stroke-width':3,fill:'none','stroke-linecap':'round'},g);
    const leaf=el('g',{opacity:0,class:'fadeT'},g); [[0,-42,13,'#4FA54C'],[-11,-33,9,'#5DB257'],[10,-37,10,'#47994A']].forEach(([a,b,c,col])=>el('circle',{cx:a,cy:b,r:c,fill:col},leaf));
    trees.push({leaf,thr:.5+i*.06}); });
  el('ellipse',{cx:180,cy:238,rx:40,ry:14,fill:'#8C8579'},svg);
  const water=el('ellipse',{cx:180,cy:238,rx:31,ry:9.5,fill:'#3A2A1A',class:'fadeA'},svg);
  el('ellipse',{cx:180,cy:238,rx:40,ry:14,fill:'none',stroke:'#BEB5A5','stroke-width':5},svg);
  const ripple=el('ellipse',{cx:180,cy:238,rx:6,ry:2,fill:'none',stroke:'#FFFFFF','stroke-width':1.2,opacity:0},svg);
  const rain=el('g',{class:'rain',opacity:0},svg);
  for(let i=0;i<50;i++){ const x=r()*380,y=r()*280; el('line',{x1:x.toFixed(0),y1:y.toFixed(0),x2:(x-3).toFixed(0),y2:(y+11).toFixed(0),stroke:'#E3F1FF','stroke-width':1.2,opacity:.75,style:`animation-delay:${(-r()).toFixed(2)}s`},rain); }
  const light=el('rect',{width:360,height:300,fill:'#FFF2C0',opacity:0,class:'fadeA',style:'mix-blend-mode:screen'},svg);
  const drop=el('path',{d:'M180,196 q-6,10 0,14 q6,-4 0,-14z',fill:'#74C4E8',opacity:0},svg);
  return { update(n,goal,tap){ const t=goal||100,p=Math.min(1,n/t);
    water.setAttribute('fill',n>0?'#74C4E8':'#3A2A1A');
    green.setAttribute('r',n>0?(26+p*330).toFixed(0):0);
    river.setAttribute('opacity',p>=.5?1:0); flowers.setAttribute('opacity',p>=.7?1:0);
    trees.forEach(tr=>tr.leaf.setAttribute('opacity',p>=tr.thr?1:0));
    const raining=p>=.25&&p<1; rain.setAttribute('opacity',raining?.9:0); rsky.setAttribute('opacity',raining?.85:0); clouds.setAttribute('opacity',raining?1:0);
    sun.setAttribute('opacity',raining?0:1); lsky.setAttribute('opacity',p>=1?1:0); light.setAttribute('opacity',p>=1?.3:0);
    if(tap){ drop.setAttribute('opacity',1); restart(drop,'drop'); setTimeout(()=>{ ripple.setAttribute('opacity',1); restart(ripple,'rippleA'); },560); }
  }};
};

S.kanz = function(svg){
  const {defs,P}=setup(svg,null,'meet');
  us(lin(defs,P+'b',[[0,'#24180F'],[1,'#53361C']])); rad(defs,P+'g',[[0,'#FFD36B'],[1,'#FFD36B',0]]); lin(defs,P+'w',[[0,'#8B5A2B'],[1,'#5A3716']]);
  bg(svg,u(P,'b'));
  const glow=el('circle',{cx:180,cy:200,r:210,fill:u(P,'g'),opacity:.15,class:'fadeA'},svg);
  el('path',{d:'M94,206 L108,128 Q180,104 252,128 L266,206Z',fill:u(P,'w'),stroke:'#3C240E','stroke-width':3},svg);
  el('path',{d:'M108,128 Q180,104 252,128',stroke:'#E2B24E','stroke-width':8,fill:'none'},svg);
  el('rect',{x:96,y:198,width:168,height:13,fill:'#1A1008'},svg);
  const gems=el('g',{},svg);
  el('rect',{x:84,y:206,width:192,height:86,rx:8,fill:u(P,'w'),stroke:'#3C240E','stroke-width':3},svg);
  [104,160,200,256].forEach(x=>el('rect',{x:x-6,y:206,width:12,height:86,fill:'#D9A441'},svg));
  el('rect',{x:84,y:206,width:192,height:11,fill:'#E2B24E'},svg);
  el('rect',{x:168,y:232,width:24,height:26,rx:4,fill:'#E2B24E',stroke:'#7A5420','stroke-width':2},svg);
  const fx=el('g',{},svg); let cnt=0;
  const gem=i=>{ const r=rng(i*31+5), lvl=Math.min(1,i/140), x=180+(r()-.5)*(160-lvl*70), y=206-lvl*92-r()*12, s=6+r()*5;
    const c=['#5AD1FF','#FF5A8A','#6DFF9C','#FFD84D','#B884FF','#FFFFFF'][Math.floor(r()*6)];
    const g=el('g',{transform:`translate(${x.toFixed(1)},${y.toFixed(1)})`}), inn=el('g',{},g);
    el('polygon',{points:`0,${-s} ${s*.8},0 0,${s} ${-s*.8},0`,fill:c,stroke:'rgba(0,0,0,.25)','stroke-width':1},inn);
    el('polygon',{points:`0,${-s} ${s*.8},0 0,0`,fill:'#FFFFFF',opacity:.4},inn); return {g,inn,x,y}; };
  return { update(n,goal,tap){ const m=Math.min(n,170);
    while(cnt>m){ gems.lastChild&&gems.lastChild.remove(); cnt--; }
    while(cnt<m){ const o=gem(cnt); if(tap){ o.inn.classList.add('pop'); burst(fx,o.x,o.y,'#FFE7A0',6,14,1.6); } gems.appendChild(o.g); cnt++; }
    glow.setAttribute('opacity',(.15+Math.min(1,n/100)*.85).toFixed(2));
  }};
};

function balance(svg,P,opt){
  const g={};
  el('rect',{x:176,y:76,width:8,height:186,rx:3,fill:'#B08A4A'},svg);
  el('path',{d:'M146,264 H214 L200,248 H160Z',fill:'#B08A4A'},svg);
  g.beam=el('g',{class:'beam'},svg); g.beam.style.transformOrigin='180px 80px';
  el('rect',{x:62,y:76,width:236,height:7,rx:3.5,fill:'#C9A45E'},g.beam);
  el('circle',{cx:180,cy:80,r:8,fill:'#D9B46B'},svg);
  g.L=el('g',{class:'pan'},svg); g.R=el('g',{class:'pan'},svg);
  [g.L,g.R].forEach(p=>{ el('path',{d:'M0,0 L-26,64 M0,0 L26,64',stroke:'#C9A45E','stroke-width':1.4},p); el('path',{d:'M-36,64 Q0,88 36,64Z',fill:'#C9A45E'},p); });
  g.Lc=el('g',{},g.L); g.Rc=el('g',{},g.R);
  g.place=function(a){ const rad=a*Math.PI/180, L=116; g.beam.style.transform=`rotate(${a}deg)`;
    g.L.style.transform=`translate(${180-L*Math.cos(rad)}px,${80-L*Math.sin(rad)}px)`; g.R.style.transform=`translate(${180+L*Math.cos(rad)}px,${80+L*Math.sin(rad)}px)`; };
  g.place(0); return g;
}

S.hamd = function(svg){
  const {defs,P}=setup(svg,null,'meet');
  us(lin(defs,P+'s',[[0,'#1E3566'],[.6,'#6E9ED0'],[1,'#F0E2BF']]),-40,270); rad(defs,P+'pl',[[0,'#FFF1A8'],[1,'#FFCF4D',0]]);
  bg(svg,u(P,'s'));
  el('path',{d:'M0,262 Q120,248 200,256 T760,252 V900 H-400 V258Z',fill:'#8A7A55'},svg);
  const stars=el('g',{},svg), parts=el('g',{},svg);
  const b=balance(svg,P);
  const light=el('circle',{cx:0,cy:58,r:30,fill:u(P,'pl'),opacity:0,class:'fadeA'},b.Rc);
  return { update(n,goal,tap){ b.place(n>0?13:0); light.setAttribute('opacity',n>0?1:0);
    const m=Math.min(n,220);
    while(stars.childNodes.length>m) stars.lastChild.remove();
    while(stars.childNodes.length<m){ const i=stars.childNodes.length, r=rng(i*13+1); el('circle',{cx:(8+r()*344).toFixed(0),cy:(10+r()*236).toFixed(0),r:(.8+r()*1.9).toFixed(1),fill:'#FFF3B0',class:'twinkle',style:`animation-delay:${(r()*2).toFixed(2)}s`},stars); }
    if(tap){ const x=30+Math.random()*300, c=el('circle',{cx:x,cy:262,r:4.5,fill:'#FFF1A8',class:'riseP'},parts); setTimeout(()=>c.remove(),1700); }
  }};
};

S.four = function(svg){
  const {defs,P}=setup(svg,null,'meet');
  us(lin(defs,P+'s',[[0,'#FBF6EA'],[1,'#F1E8D3']])); rad(defs,P+'gl',[[0,'#FFE3A3'],[1,'#FFE3A3',0]]);
  bg(svg,u(P,'s'));
  el('rect',{x:-400,y:264,width:1160,height:900,fill:'#E9DFC8'},svg);
  const b=balance(svg,P);
  [[-22,46,12,18],[-8,42,12,22],[6,48,10,16],[-16,32,12,12],[-2,28,12,13],[12,36,10,12]].forEach(([x,y,w,h])=>el('rect',{x,y,width:w,height:h,rx:2,fill:['#D8D2C2','#CFC8B6','#E2DCCD'][Math.abs(x)%3]},b.Lc));
  const halo=el('circle',{cx:0,cy:52,r:40,fill:u(P,'gl'),opacity:0,class:'fadeA'},b.Rc);
  const orbs=[[-14,56],[0,50],[14,56]].map(([x,y])=>el('circle',{cx:x,cy:y,r:6,fill:'#E2A93B',opacity:0,class:'fadeT'},b.Rc));
  const lbl=el('text',{x:76,y:200,'text-anchor':'middle','font-size':10,fill:'#6B6B70','font-family':'inherit'},svg); lbl.textContent='ذكر من الفجر إلى الضحى';
  const lbl2=el('text',{x:290,y:250,'text-anchor':'middle','font-size':10.5,'font-weight':600,fill:'#8A5A0B','font-family':'inherit'},svg); lbl2.textContent='أربع كلمات × ٣';
  return { update(n,goal,tap){ const k=Math.min(n,3);
    b.place(-12+k*8); orbs.forEach((o,i)=>o.setAttribute('opacity',i<k?1:0)); halo.setAttribute('opacity',k/3);
    lbl.setAttribute('y',(200-(k*8)*1.9).toFixed(0)); lbl2.setAttribute('y',(212+(k*8)*1.9).toFixed(0));
  }};
};

S.kalimatan = function(svg){
  const {defs,P}=setup(svg,null,'meet');
  us(lin(defs,P+'s',[[0,'#F8F3E6'],[1,'#EDE3CC']])); rad(defs,P+'gl',[[0,'#FFE3A3'],[1,'#FFE3A3',0]]);
  bg(svg,u(P,'s'));
  el('rect',{x:-400,y:264,width:1160,height:900,fill:'#E4D9BF'},svg);
  const b=balance(svg,P);
  const feather=el('g',{class:'floaty'},b.Lc);
  el('path',{d:'M-14,56 C-6,36 10,30 18,26 C12,38 4,50 -14,56Z',fill:'#FFFFFF',stroke:'#C9BFA6','stroke-width':1},feather);
  el('path',{d:'M-14,56 L14,30',stroke:'#C9BFA6','stroke-width':1},feather);
  const halo=el('circle',{cx:0,cy:52,r:40,fill:u(P,'gl'),opacity:0,class:'fadeA'},b.Rc);
  const pile=el('g',{},b.Rc); let cnt=0; const fx=el('g',{},svg);
  return { update(n,goal,tap){ const t=goal||100, p=Math.min(1,n/t);
    b.place(p*15); halo.setAttribute('opacity',p);
    const m=Math.min(n,30); while(cnt>m){ pile.lastChild.remove(); cnt--; }
    while(cnt<m){ const r=rng(cnt*17+3), lvl=cnt/30; const c=el('circle',{cx:((r()-.5)*44*(1-lvl*.5)).toFixed(1),cy:(60-lvl*16-r()*4).toFixed(1),r:3.6,fill:'#E2A93B',stroke:'#B07A1C','stroke-width':.6},pile); if(tap) c.classList.add('pop'); cnt++; }
  }};
};

S.alf = function(svg){
  const {defs,P}=setup(svg,null,'meet');
  us(lin(defs,P+'s',[[0,'#141A33'],[1,'#2E2A4A']])); rad(defs,P+'l',[[0,'#FFE7A0'],[1,'#FFB63B',0]]);
  bg(svg,u(P,'s'));
  el('path',{d:'M0,278 Q180,262 360,278 L760,278 V900 H-400 V278Z',fill:'#1F2A22'},svg);
  const lamps=[], fx=el('g',{},svg);
  for(let i=0;i<100;i++){ const col=i%10,row=Math.floor(i/10), x=36+col*32, y=30+row*24.5;
    const g=el('g',{transform:`translate(${x},${y})`},svg);
    const halo=el('circle',{r:13,fill:u(P,'l'),opacity:0,class:'fadeA'},g);
    el('path',{d:'M-3,-7 h6 l1,2 h-8z',fill:'#6B5A3A'},g);
    const body=el('rect',{x:-4.5,y:-5,width:9,height:11,rx:3,fill:'#3A3550',stroke:'#6B5A3A','stroke-width':1},g);
    lamps.push({halo,body,x,y}); }
  return { update(n,goal,tap){ lamps.forEach((l,i)=>{ const on=n>i; l.halo.setAttribute('opacity',on?.9:0); l.body.setAttribute('fill',on?'#FFD978':'#3A3550'); });
    if(tap&&n>0&&n<=100){ const l=lamps[n-1]; burst(fx,l.x,l.y,'#FFE7A0',6,14,1.6); } } };
};

S.bism = function(svg){
  const {defs,P}=setup(svg,null,'meet');
  us(lin(defs,P+'s',[[0,'#0F2140'],[1,'#2D4F7C']])); lin(defs,P+'e',[[0,'#6CB6E0'],[1,'#2E7AAE']]); rad(defs,P+'g',[[0,'#BFE0FF',.6],[1,'#BFE0FF',0]]);
  bg(svg,u(P,'s'));
  const r=rng(9); for(let i=0;i<40;i++) el('circle',{cx:(r()*360).toFixed(0),cy:(r()*300).toFixed(0),r:(.5+r()*1.2).toFixed(1),fill:'#FFFFFF',class:'twinkle',style:`animation-delay:${(r()*3).toFixed(2)}s`},svg);
  const glow=el('circle',{cx:180,cy:150,r:150,fill:u(P,'g'),opacity:0,class:'fadeA'},svg);
  const rings=[118,94,72].map((R,i)=>el('circle',{cx:180,cy:150,r:R,fill:'none',stroke:'#FFFFFF','stroke-width':4,opacity:.12,'stroke-dasharray':i===1?'10 6':'none',class:'spin'+i},svg));
  el('circle',{cx:180,cy:150,r:48,fill:u(P,'e')},svg);
  el('path',{d:'M146,136 q10,-14 24,-8 q8,10 -4,16 q-12,4 -20,-8z M188,158 q14,-8 22,4 q-2,14 -16,12 q-10,-4 -6,-16z M168,176 q6,-4 12,2 q-2,6 -10,4z',fill:'#6FB36A'},svg);
  const lbl=el('text',{x:180,y:288,'text-anchor':'middle','font-size':11,fill:'#C9D8EE','font-family':'inherit'},svg); lbl.textContent='في الأرض ولا في السماء';
  return { update(n,goal,tap){ rings.forEach((c,i)=>{ const on=n>i; c.setAttribute('stroke',on?'#FFD27A':'#FFFFFF'); c.setAttribute('opacity',on?1:.12); c.classList.toggle('lit',on); });
    glow.setAttribute('opacity',Math.min(1,n/3)); } };
};

S.sayyid = function(svg,ctx){
  const {defs,P}=setup(svg,null,'meet'); const am=(ctx&&ctx.period)!=='pm';
  us(lin(defs,P+'s',am?[[0,'#F6C68B'],[.6,'#F9E0B6'],[1,'#FBEFD8']]:[[0,'#2B2D5C'],[.6,'#7C5C8E'],[1,'#E9A77C']]),-40,262);
  rad(defs,P+'door',[[0,'#FFF4CF'],[1,'#FFD27A',.3]]);
  bg(svg,u(P,'s'));
  if(am){ el('circle',{cx:180,cy:250,r:70,fill:'#FFE7B0',opacity:.6},svg); } else { el('circle',{cx:290,cy:54,r:14,fill:'#F5EFD8'},svg); }
  el('rect',{x:-400,y:262,width:1160,height:900,fill:am?'#D9C39A':'#3E3550'},svg);
  // gate
  el('path',{d:'M110,262 V140 A70,70 0 0 1 250,140 V262Z',fill:'#E8DCC0',stroke:'#B79E6E','stroke-width':3},svg);
  const inner=el('path',{d:'M124,262 V144 A56,56 0 0 1 236,144 V262Z',fill:u(P,'door')},svg);
  const L=el('g',{class:'doorL'},svg), R=el('g',{class:'doorR'},svg);
  L.style.transformOrigin='124px 200px'; R.style.transformOrigin='236px 200px';
  el('path',{d:'M124,262 V144 A56,56 0 0 1 180,88 V262Z',fill:'#8C5E34',stroke:'#5E3C1C','stroke-width':2},L);
  el('path',{d:'M236,262 V144 A56,56 0 0 0 180,88 V262Z',fill:'#8C5E34',stroke:'#5E3C1C','stroke-width':2},R);
  el('circle',{cx:172,cy:200,r:3,fill:'#E2B24E'},L); el('circle',{cx:188,cy:200,r:3,fill:'#E2B24E'},R);
  const fx=el('g',{},svg);
  return { update(n,goal,tap){ const open=n>=1; L.classList.toggle('open',open); R.classList.toggle('open',open); if(tap&&open) burst(fx,180,190,'#FFE7A0',14,40,2.2); } };
};

S.dhunnun = function(svg){
  const {defs,P}=setup(svg,null,'meet');
  us(lin(defs,P+'s',[[0,'#0A1A2E'],[1,'#03070F']])); us(lin(defs,P+'dawn',[[0,'#F2C98E'],[1,'#7FB2D6']]),-60,70);
  rad(defs,P+'o',[[0,'#FFF3C4'],[1,'#FFD27A',0]]);
  bg(svg,u(P,'s'));
  const top=el('rect',{x:-400,y:-500,width:1160,height:570,fill:u(P,'dawn'),opacity:0,class:'fadeA'},svg);
  const shore=el('path',{d:'M0,64 Q90,52 180,60 T360,58 V70 H0Z',fill:'#D9C39A',opacity:0,class:'fadeA'},svg);
  el('path',{d:'M0,70 Q90,64 180,70 T360,70',stroke:'#4C7EA8','stroke-width':1.2,fill:'none',opacity:.6},svg);
  const whale=el('g',{class:'whale'},svg);
  el('path',{d:'M60,250 C60,214 110,196 170,198 C230,200 270,214 288,232 C300,220 314,214 328,216 C318,228 316,240 322,254 C306,250 296,246 288,240 C268,270 220,284 160,282 C100,280 60,272 60,250Z',fill:'#16314F'},whale);
  el('path',{d:'M80,262 C120,276 200,278 250,262',stroke:'#24496E','stroke-width':2,fill:'none'},whale);
  el('circle',{cx:96,cy:236,r:3,fill:'#9CC3E6'},whale);
  const orbs=el('g',{},svg);
  return { update(n,goal,tap){ const p=Math.min(1,n/33);
    whale.style.transform=`translateY(${(-p*60).toFixed(1)}px)`; top.setAttribute('opacity',p); shore.setAttribute('opacity',p);
    if(tap){ const x=110+Math.random()*120, c=el('circle',{cx:x,cy:236-p*60,r:5,fill:u(P,'o'),class:'riseO'},orbs); setTimeout(()=>c.remove(),2000); }
  }};
};

window.SCENES=S; window.makeFarm=farm;
})();
