/* غِراس — منطق التطبيق */
(function(){
const $ = s => document.querySelector(s);
const ar = n => Number(n).toLocaleString('ar-EG');
const W = window.AWRAD, BY = Object.fromEntries(W.map(a=>[a.id,a]));
const T = window.TASBEEH, SES = window.SESSION, SL = window.SLEEP, FS = window.FASTS;
const Cap = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : {};
const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

/* ================= state ================= */
const KEY='ghiras-v2';
const APP_VERSION='1.6.0';
/* نسخة الويب (آيفون): تُخفى الخيارات التي لا يدعمها المتصفح */
const WEB=!!window.GH_WEB, HAS_VIB=!!(Cap.Haptics||navigator.vibrate), HAS_NOTIF=!WEB||!!Cap.LocalNotifications;
const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const yKey=()=>{const d=new Date(); d.setDate(d.getDate()-1); return dayKey(d);};
const DEF_NOTIF={am:true,pm:true,hisn:true,sleep:true,fast:true,prayer:false,palm:true,dhikr:true,friday:true,weekly:true,hilal:true,season:true};
const fresh=()=>({v:3,day:dayKey(),c:{},tot:{},tas:{},kursi:{},streak:0,last:null,best:0,hisnDays:0,hist:{},ms:[],onboarded:false,
  act:{},since:dayKey(),prefs:{hap:true,sound:false,vol:true,theme:'auto',city:'riyadh',fs:1,hOff:0,sleepAt:'21:00',adh:'short',cloud:true,notif:{...DEF_NOTIF}}});
const hadState=(()=>{ try{ return !!localStorage.getItem(KEY); }catch(e){ return true; } })();
let S; try{ S=JSON.parse(localStorage.getItem(KEY))||fresh(); }catch(e){ S=fresh(); }
(function migrate(){ const f=fresh(); S.prefs=Object.assign(f.prefs,S.prefs||{}); S.prefs.notif=Object.assign({...DEF_NOTIF},S.prefs.notif||{}); S.hist=S.hist||{}; S.ms=S.ms||[]; S.act=S.act||{}; S.since=S.since||dayKey(); if((S.v||0)<3) S.onboarded=false; S.v=3; })();
/* الجسر مع أندرويد: ودجت الشاشة الرئيسية + نسخة تدخل في نسخ أندرويد الاحتياطي */
const GN=Cap.GhirasNative; let gnReady=false, gnT=null;
function pushNative(){ if(!GN||!gnReady) return; clearTimeout(gnT); gnT=null; try{ GN.sync({palms:S.c.palm||0,total:S.tot.palm||0,streak:S.streak||0,last:S.last||'',day:S.day||'',state:S.prefs.cloud===false?'':JSON.stringify(S)}); }catch(e){} }
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} if(GN&&gnReady){ clearTimeout(gnT); gnT=setTimeout(pushNative,900); } };
function roll(){ if(S.day!==dayKey()){ S.day=dayKey(); S.c={}; S.tas={}; S.kursi={}; save(); } }
roll(); save();
const period=()=> window.Prayer.period(new Date(), S.prefs.city);
let curPeriod=period();
const ckey=(id,p)=> BY[id]&&BY[id].period ? id+'@'+(p||curPeriod) : id;
const cnt=(id,p)=> S.c[ckey(id,p)]||0;
const tot=id=> S.tot[id]||0;
const skey=(z,p)=> z.day ? 'sess:'+z.id : z.shared ? ckey(z.id,p) : 'sess:'+z.id+'@'+p;
const scnt=(z,p)=> S.c[skey(z,p)]||0;
const FULL=window.FULLSET.map(z=>z.quran?{...z,am:SL[0].am}:(z.ref?SES.find(x=>x.id===z.ref):z));
const adhFull=()=>S.prefs.adh==='full';
const fullOf=p=>FULL.filter(z=>!z.only||z.only===p);
const listOf=p=> p==='sleep'?SL:(adhFull()?fullOf(p):SES);
const times=n=> n===1?'مرة':n===2?'مرتان':`${ar(n)} ${n<=10?'مرات':'مرة'}`;
const sessDone=p=> listOf(p).filter(z=>scnt(z,p)>=z.n).length;
function touchStreak(){ const t=dayKey(); S.act[t]=1; if(S.last!==t){ S.streak=(S.last===yKey())?(S.streak||0)+1:1; S.last=t; S.best=Math.max(S.best||0,S.streak); } }
function bump(id,d,p){ roll(); if(d>0) touchStreak(); const k=ckey(id,p); S.c[k]=Math.max(0,(S.c[k]||0)+d); S.tot[id]=Math.max(0,(S.tot[id]||0)+d); if(id==='palm') S.hist[S.day]=S.c.palm; save(); checkMilestones(); }
const wadd=(k,d)=>{ if(WEB){ S.w=S.w||{}; S.w[k]=Math.max(0,(S.w[k]||0)+d); } };
/* الوقت القديم ١٠:٣٠ كان افتراضيًا، فيتحوّل إلى ٩ ما لم يختر المستخدم وقتًا بعد هذا الإصدار */
if(!S.prefs.sleepSet&&S.prefs.sleepAt==='22:30') S.prefs.sleepAt='21:00';
const SLT=[...Array(25)].map((_,i)=>{ const m=(19*60+i*15)%1440; return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); });
const sleepOpts=()=>SLT.map(t=>`<option value="${t}" ${t===(S.prefs.sleepAt||'21:00')?'selected':''}>${fmtT(t)}</option>`).join('');
const ishaNote=()=>`العشاء اليوم في ${cityName()} ${window.Prayer.fmt(window.Prayer.day(new Date(),S.prefs.city).isha)}، والتذكير يأتي بعده دائمًا.`;
const setSleep=v=>{ S.prefs.sleepAt=v; S.prefs.sleepSet=true; save(); scheduleAll(); };
const streakNow=()=> (S.last===dayKey()||S.last===yKey()) ? (S.streak||0) : 0;
const pName=p=> p==='am'?'الصباح':p==='pm'?'المساء':'النوم';

/* ================= theme ================= */
const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
function applyFs(){ document.documentElement.style.setProperty('--fs',S.prefs.fs||1); }
applyFs();
function applyTheme(){ const t=S.prefs.theme==='auto' ? (mq&&mq.matches?'dark':'light') : S.prefs.theme; document.documentElement.setAttribute('data-theme',t); const m=document.querySelector('meta[name=theme-color]'); if(m) m.setAttribute('content',t==='dark'?'#000000':'#F2F2F7'); }
if(mq&&mq.addEventListener) mq.addEventListener('change',applyTheme);
applyTheme();

/* ================= helpers ================= */
function icon(name,color,extra=''){ return `<svg viewBox="0 0 24 24" ${extra} style="stroke:${color||'currentColor'}" aria-hidden="true">${window.ICONS[name]||''}</svg>`; }
const ico=(a,size='')=>`<div class="ico ${size}" style="--tint:${a.tint};background:${a.bg}">${icon(a.icon,a.tint)}</div>`;
const chev = `<svg class="chev" viewBox="0 0 8 14" aria-hidden="true"><path d="M7 1L1 7l6 6" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const doneMark = `<svg class="done" viewBox="0 0 24 24" role="img" aria-label="مكتمل"><circle cx="12" cy="12" r="11" fill="var(--accent)" style="fill:var(--accent)"/><path d="M7 12.5l3.2 3L17 9" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const halfMark = `<svg class="done" viewBox="0 0 24 24" role="img" aria-label="جزئي"><circle cx="12" cy="12" r="10" fill="none" style="stroke:var(--sep)" stroke-width="2.5"/><path d="M12 2a10 10 0 0 1 0 20" fill="none" style="stroke:var(--accent-text)" stroke-width="2.5"/></svg>`;
let actx=null;
function tick(){ if(!S.prefs.sound) return; try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); const o=actx.createOscillator(), g=actx.createGain(); o.type='sine'; o.frequency.setValueAtTime(660,actx.currentTime); o.frequency.exponentialRampToValueAtTime(420,actx.currentTime+.07); g.gain.setValueAtTime(.0001,actx.currentTime); g.gain.exponentialRampToValueAtTime(.18,actx.currentTime+.005); g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+.09); o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime+.1); }catch(e){} }
function haptic(strong){ tick(); if(!S.prefs.hap) return; try{ if(Cap.Haptics) Cap.Haptics.impact({style:strong?'MEDIUM':'LIGHT'}); else if(navigator.vibrate) navigator.vibrate(strong?25:10); }catch(e){} }
const hDate=(d=new Date())=>{ const x=new Date(d); x.setDate(x.getDate()+(S.prefs.hOff||0)); return x; };
function hijri(){ const d=new Date(); try{ return d.toLocaleDateString('ar-EG',{weekday:'long'})+'، '+hDate(d).toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-arab',{day:'numeric',month:'long',year:'numeric'}); }catch(e){ return d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'}); } }
let HF=null;
function hparts(d){ try{ HF=HF||new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric'}); const f=HF.formatToParts(hDate(d)), g=t=>parseInt(f.find(p=>p.type===t).value,10); return {d:g('day'),m:g('month'),y:g('year')}; }catch(e){ return null; } }
const DAYN=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
/* أيام الصيام المستحب لتاريخ معيّن (لا تذكير في رمضان والعيدين وأيام التشريق) */
function fastsFor(d){
  const h=hparts(d); if(!h) return []; const wd=d.getDay(), out=[];
  if(h.m===9 || (h.m===10&&h.d===1) || (h.m===12&&h.d>=10&&h.d<=13)) return [];
  if(h.m===12&&h.d===9) out.push(['arafah','يوم عرفة']);
  if(h.m===1&&h.d===9) out.push(['tasua','تاسوعاء']);
  if(h.m===1&&h.d===10) out.push(['ashura','يوم عاشوراء']);
  if(h.d>=13&&h.d<=15) out.push(['beed',h.d===13?'أول الأيام البيض':'من الأيام البيض']);
  if(wd===1||wd===4) out.push(['monthu','صيام '+DAYN[wd]]);
  return out;
}
function seasonFor(d){ const h=hparts(d); if(!h) return null;
  if(h.m===9) return ['ramadan',`رمضان · اليوم ${ar(h.d)}`];
  if(h.m===12&&h.d<=9) return ['dhul',`من عشر ذي الحجة · اليوم ${ar(h.d)}`];
  if(h.m===10&&h.d>=2) return ['shawwal','شوال · وقت صيام الست'];
  return null; }
function seasonStartFor(d){ const h=hparts(d); if(!h) return null;
  if(h.m===9&&h.d===1) return ['ramadan','رمضان غدًا حسب تقويم أم القرى — تابع إعلان الرؤية في بلدك'];
  if(h.m===12&&h.d===1) return ['dhul','تبدأ غدًا عشر ذي الحجة — أفضل أيام الدنيا'];
  if(h.m===10&&h.d===2) return ['shawwal','من غدٍ تبدأ صيام الست من شوال'];
  return null; }
const HM=['المحرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذي القعدة','ذي الحجة'];
const addDays=(d,n)=>{ const x=new Date(d); x.setDate(x.getDate()+n); return x; };
/* موسم الدعاء الحالي: أول الشهر (من مغرب ليلته)، رمضان، عرفة، عشر ذي الحجة */
function duaSeason(now){
  const h=hparts(now), n=hparts(addDays(now,1)); if(!h||!n) return null;
  const night=now>=window.Prayer.day(now,S.prefs.city).maghrib, e=night?n:h;
  if(e.d===1) return ['hilal','هلال شهر '+HM[e.m-1]];
  if(h.m===12&&h.d===9&&!night) return ['arafah','اليوم يوم عرفة'];
  if(e.m===9) return ['ramadan',e.d>=21&&night?`ليلة ${ar(e.d)} من رمضان`:`رمضان · اليوم ${ar(h.m===9?h.d:1)}`];
  if(h.m===12&&h.d<=9) return ['dhul',`عشر ذي الحجة · اليوم ${ar(h.d)}`];
  return null;
}
const prayerTotal=k=> S.tas[k]||0;
const cityName=()=> window.Prayer.city(S.prefs.city)[1];

/* ================= navigation ================= */
const TABS=[['home','اليوم','clock'],['farm','المزرعة','palm'],['list','الأوراد','list'],['ev','المصادر','book']];
let tab='home', stack=[], activeTap=null;
function renderTabbar(){ $('#tabbar').innerHTML = TABS.map(([k,l,i])=>`<button class="tab ${tab===k?'on':''}" data-tab="${k}">${icon(i)}<span>${l}</span></button>`).join(''); }
$('#tabbar').addEventListener('click',e=>{ const b=e.target.closest('[data-tab]'); if(b) showTab(b.dataset.tab); });
function hideAll(){ document.querySelectorAll('.view').forEach(v=>v.classList.add('hidden')); document.querySelectorAll('.banner,.flash').forEach(e=>e.remove()); }
function showTab(k){ closeSheet(); tab=k; stack=[]; activeTap=null; hideAll(); $('#v-'+k).classList.remove('hidden'); $('#tabbar').classList.remove('hidden'); renderTabbar(); RENDER[k](); }
function push(view){ closeSheet(); stack.push(view); hideAll(); const v=$('#v-'+view); v.classList.remove('hidden'); v.classList.remove('push'); void v.offsetWidth; v.classList.add('push'); $('#tabbar').classList.add('hidden'); }
function back(){ if($('#sheetHost').innerHTML){ closeSheet(); return true; } if(stack[stack.length-1]==='dua'&&duaSec){ openDua(); return true; } if(stack.length){ showTab(tab); return true; } if(tab!=='home'){ showTab('home'); return true; } return false; }
const backLabel=()=>TABS.find(t=>t[0]===tab)[1];
const navHTML=(title,id,sh)=>`<div class="nav"><button class="back" id="${id}Back">${icon('chevronR')}<span>${backLabel()}</span></button><div class="ttl">${title}</div><div class="end">${sh?shBtn(sh,'infoBtn'):''}<button class="infoBtn" id="${id}Info" aria-label="الدليل">${icon('info')}</button></div></div>`;
function route(open){ if(!open) return; if(open.startsWith('sura-')){ openSura(open.slice(5)); return; } if(open==='quran'){ S.kh?openQuran():khSetup(); return; } if(open==='free'){ openFree(); return; } if(open.startsWith('season-')){ openSeason(open.slice(7)); return; } if(open.startsWith('fast-')){ const f=FS[open.slice(5)]; if(f) infoSheet({name:f.title,icon:'moon',tint:'#8A5A12',bg:'#F6EEDB',hadith:f.hadith,src:f.src,grade:f.grade}); return; } if(open.startsWith('adhkar')) openAdhkar(open.split('-')[1]); else if(open.startsWith('tas')) openTasbeeh(open.split('-')[1]); else if(BY[open]) openWird(open); }

/* ================= rows ================= */
function rowHTML(a){
  let right='';
  if(a.period){ const now=cnt(a.id,curPeriod)>=a.target; right=now?doneMark:`<span class="rval">${ar(cnt(a.id,curPeriod))} / ${ar(a.target)}</span>`; }
  else if(a.target===0) right=`<span class="rval">${ar(cnt(a.id))}</span>`;
  else if(a.id==='palm') right=`<span class="rval ok">${ar(cnt('palm'))}</span>`;
  else { const n=cnt(a.id); right=n>=a.target?doneMark:`<span class="rval">${ar(n)} / ${ar(a.target)}</span>`; }
  const st=p=>`${pName(p)}: ${cnt(a.id,p)>=a.target?'تم':'لم يتم'}`, other=curPeriod==='am'?'pm':'am';
  const sub=a.period?`${st(curPeriod)} · ${st(other)}`:a.short;
  return `<button class="row" data-open="${a.id}">${ico(a)}<div class="rtext"><b>${a.name}</b><small>${sub}</small></div>${right}${chev}</button>`;
}
function bind(root){ root.querySelectorAll('[data-sura]').forEach(b=>b.onclick=()=>openSura(b.dataset.sura)); root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openWird(b.dataset.open)); root.querySelectorAll('[data-prayer]').forEach(b=>b.onclick=()=>openTasbeeh(b.dataset.prayer)); root.querySelectorAll('[data-adhkar]').forEach(b=>b.onclick=()=>openAdhkar(b.dataset.adhkar)); }
function prayersHTML(){
  const t=window.Prayer.day(new Date(),S.prefs.city);
  return `<div class="prayers">${T.prayers.map(([k,l])=>{ const n=prayerTotal(k), full=n>=100;
    const inner = full ? `<svg viewBox="0 0 24 24" style="stroke:#fff;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round">${window.ICONS.check}</svg>` : (n>0?ar(n):'');
    return `<button class="pr" data-prayer="${k}"><i class="${full?'full':n>0?'part':''}">${inner}</i><span>${l}</span><small>${window.Prayer.fmt(t[k])}</small></button>`; }).join('')}</div>`;
}
function sessionCardHTML(p){
  const d=sessDone(p), all=listOf(p).length, other=p==='am'?'pm':'am';
  return `<div class="big"><div class="top"><div class="ico" style="--tint:${p==='am'?'#B7791F':'#4F46A5'};background:${p==='am'?'#FBF0DC':'#E8E6F6'}">${icon(p==='am'?'sun':'moon',p==='am'?'#B7791F':'#4F46A5')}</div>
    <div style="flex:1"><b>أذكار ${pName(p)}</b><small>${d>=all?'اكتملت — تقبّل الله':`${ar(d)} من ${ar(all)} · ${adhFull()?'الكاملة':'المختصرة'}`}</small></div>${d>=all?doneMark:''}</div>
    <div class="bar" style="margin:0"><i style="width:${d/all*100}%;background:var(--accent)"></i></div>
    <div class="row2"><button class="btn" data-adhkar="${p}">${d===0?'ابدأ':d>=all?'راجعها':'أكمل'}</button><button class="btn alt" data-adhkar="${other}">أذكار ${pName(other)}</button></div></div>`;
}

const SES_STYLE={am:['sun','#B7791F','#FBF0DC'],pm:['moon','#4F46A5','#E8E6F6'],sleep:['night','#2E3A6B','#E3E6F1']};
const sesIco=p=>{ const [i,t,b]=SES_STYLE[p]; return `<div class="ico" style="--tint:${t};background:${b}">${icon(i,t)}</div>`; };
/* ================= v1.5: سور يومية (الملك كل ليلة، والكهف يوم الجمعة) ================= */
const SURAS={
  mulk:{n:67,name:'سورة الملك',sub:'تُقرأ قبل النوم · ٣٠ آية',icon:'quran',tint:'#2E3A6B',bg:'#E3E6F1',hadith:'«إن سورةً من القرآن ثلاثون آيةً شفعت لرجلٍ حتى غُفر له، وهي سورة تبارك الذي بيده الملك»',src:'أبو داود (1400) · الترمذي (2891)',grade:'حسن',tip:'وكان النبي ﷺ لا ينام حتى يقرأ «الم تنزيل» السجدة و«تبارك الذي بيده الملك» — الترمذي (2892).'},
  kahf:{n:18,name:'سورة الكهف',sub:'نورٌ ما بين الجمعتين · ١١٠ آيات',icon:'quran',tint:'#1E7A4C',bg:'#E3F0E7',hadith:'«مَن قرأ سورة الكهف في يوم الجمعة أضاء له من النور ما بين الجمعتين»',src:'الحاكم (3392) · البيهقي في الكبرى',grade:'صححه الألباني، واختُلف في رفعه ووقفه'}};
/* من مغرب الخميس إلى مغرب الجمعة؛ يعيد تاريخ الجمعة أو null */
function fridayKey(now=new Date()){ const w=now.getDay(), m=window.Prayer.day(now,S.prefs.city).maghrib; if(w===4&&now>=m) return dayKey(addDays(now,1)); if(w===5&&now<m) return dayKey(now); return null; }
const suraDone=k=> k==='kahf' ? !!S.kahf&&S.kahf===fridayKey() : (S.c['sura:'+k]||0)>0;
function suraRowHTML(k){ const x=SURAS[k], d=suraDone(k); return `<button class="row" data-sura="${k}"><div class="ico" style="--tint:${x.tint};background:${x.bg}">${icon(x.icon,x.tint)}</div><div class="rtext"><b>${x.name}</b><small>${d?'قرأتها — تقبّل الله':x.sub}</small></div>${d?doneMark:''}${chev}</button>`; }
function fridayHTML(){ return fridayKey()?`<div class="sec"><h2>يوم الجمعة</h2></div><div class="card">${suraRowHTML('kahf')}${rowHTML(BY.salat)}</div>`:''; }
async function openSura(k){
  const x=SURAS[k]; if(!x) return; const from=stack[stack.length-1]==='adhkar'?sesP:null; push('quran'); activeTap=null;
  const v=$('#v-quran'), leave=()=>from?openAdhkar(from):showTab(tab);
  const nav=()=>{ v.innerHTML=navHTML(x.name,'q')+`<div class="qload">جارٍ فتح السورة…</div>`; $('#qBack').onclick=leave; $('#qInfo').onclick=()=>infoSheet(x); };
  nav(); let A; try{ A=await loadQuran(); }catch(e){ v.querySelector('.qload').textContent='تعذّر فتح السورة'; return; }
  if(stack[stack.length-1]!=='quran') return;
  const g0=gidx(x.n,1), g1=gidx(x.n+1,1), B=A[0]; let html='';
  for(let g=g0;g<g1;g++){ let t=A[g]; if(g===g0&&t.startsWith(B)) t=t.slice(B.length).trim(); html+=`<span class="qa">${t}</span> <span class="qn">﴿${ARD(g-g0+1)}﴾</span> `; }
  v.querySelector('.qload').outerHTML=`<div class="qpage" id="qPage" style="margin-top:8px"><div class="qtext"><div class="qsura"><span>${x.name}</span></div><div class="qbasm">${B}</div>${html}</div></div><div class="qnav"><button class="btn qmain" id="qDone">${suraDone(k)?'قرأتها — رجوع':'أتممت القراءة'}</button></div>`;
  /* نحفظ موضع القراءة إلى أن تكتمل السورة، دون المساس بموضع الختمة */
  const pg=$('#qPage'), id=k==='kahf'?(fridayKey()||dayKey()):dayKey(), sp=S.spos&&S.spos[k]; let tm=0;
  if(sp&&sp.d===id&&!suraDone(k)) pg.scrollTop=sp.r*pg.scrollHeight;
  pg.onscroll=()=>{ clearTimeout(tm); tm=setTimeout(()=>{ if(!pg.isConnected) return; S.spos=S.spos||{}; S.spos[k]={d:id,r:pg.scrollTop/pg.scrollHeight}; save(); },300); };
  $('#qDone').onclick=()=>{ clearTimeout(tm); pg.onscroll=null; if(!suraDone(k)){ roll(); touchStreak(); if(k==='kahf') S.kahf=fridayKey()||S.kahf; else S.c['sura:'+k]=1; if(S.spos) delete S.spos[k]; save(); haptic(true);
    sheet(`<div class="shead">${bigIco(x)}<h2>قرأت ${x.name}</h2><span>تقبّل الله منك</span></div><button class="btn" id="qOk">تم</button><button class="btn soft" data-sh="${shReg({a:1,i:x.icon,big:'قرأتُ '+x.name,sub:'الحمد لله'})}">${SHI}شارك إنجازك</button>`,h=>{ h.querySelector('#qOk').onclick=leave; }); } else leave(); };
}
function sleepRowHTML(){ const d=sessDone('sleep'), L=SL.length; return `<button class="row" data-adhkar="sleep">${sesIco('sleep')}<div class="rtext"><b>أذكار النوم</b><small>${d>=L?'اكتملت — تصبح على خير':`${ar(L)} ذكرًا قبل أن تنام`}</small></div>${d>=L?doneMark:d?`<span class="rval">${ar(d)} / ${ar(L)}</span>`:''}${chev}</button>`; }
function seasonCardHTML(){
  const now=new Date(), today=fastsFor(now), tomo=fastsFor(addDays(now,1)), sea=seasonFor(now), ds=duaSeason(now); let out='';
  const card=(attr,ic,title,sub)=>`<button class="season" ${attr}><div class="ico" style="--tint:#8A5A12;background:#F6EEDB">${icon(ic,'#8A5A12')}</div><div class="rtext"><b>${title}</b><small>${sub}</small></div>${chev}</button>`;
  if(ds) out+=card(`data-season="${ds[0]}"`,SEA[ds[0]].icon,ds[1],SEA[ds[0]].sub);
  if(today.length) out+=card(`data-fast="${today[0][0]}"`,'moon',ds&&ds[0]==='arafah'?'صيام يوم عرفة':'اليوم: '+today.map(x=>x[1]).join(' · '),ds&&ds[0]==='arafah'?'يكفّر السنة التي قبله والتي بعده':'صيام مستحب — تقبّل الله');
  else if(tomo.length) out+=card(`data-fast="${tomo[0][0]}"`,'moon','غدًا: '+tomo.map(x=>x[1]).join(' · '),'انوِ الصيام من الليلة');
  else if(!ds&&sea) out+=card(`data-fast="${sea[0]}"`,'moon',sea[1],FS[sea[0]].title);
  return out;
}

/* ================= views ================= */
const RENDER={};
RENDER.home=function(){
  roll(); curPeriod=period();
  const garden=W.filter(a=>a.group==='garden'), shield=W.filter(a=>a.group==='shield'), karb=W.filter(a=>a.group==='karb');
  const fixedItems=W.filter(a=>a.fixed&&a.target>0);
  const doneCount=fixedItems.filter(a=>a.period?(cnt(a.id,'am')>=a.target&&cnt(a.id,'pm')>=a.target):cnt(a.id)>=a.target).length;
  const hisn=BY.hisn, hn=cnt('hisn'), t=window.Prayer.day(new Date(),S.prefs.city);
  const nextLine = curPeriod==='am' ? `وقت الصباح · المساء يبدأ مع العصر <b>${window.Prayer.fmt(t.asr)}</b>` : `وقت المساء · ${cityName()}`;
  $('#v-home').innerHTML=`<div class="scroll">
    <div class="lhead"><div><div class="sub">${hijri()}</div><h1>اليوم</h1><div class="meta">${nextLine}</div></div><div class="hbtns"><button class="circleBtn" id="thBtn" aria-label="${effTheme()==='dark'?'الوضع الفاتح':'الوضع الداكن'}">${icon(effTheme()==='dark'?'sun':'moon','currentColor','style="width:20px;height:20px;fill:none;stroke-width:1.6"')}</button><button class="circleBtn" id="setBtn" aria-label="الإعدادات">${icon('gear','currentColor','style="width:20px;height:20px;fill:none;stroke-width:1.6"')}</button></div></div>
    <button class="farmCard" id="farmCard" aria-label="افتح ورد غرس النخل"><svg id="homeFarm"></svg>
      <div class="pill" style="top:14px;right:14px"><span>مزرعتك في الجنة</span><b>${ar(tot('palm'))} نخلة</b></div>
      <div class="chip" style="bottom:12px;left:12px">+${ar(cnt('palm'))} اليوم</div></button>
    <div class="stats"><div class="stat"><b>${ar(cnt('palm'))}</b><span>نخلة اليوم</span></div><div class="stat"><b>${ar(streakNow())}</b><span>يوم متتالي</span></div><div class="stat"><b>${ar(doneCount)} / ${ar(fixedItems.length)}</b><span>أوراد مكتملة</span></div></div>
    ${seasonCardHTML()}
    ${fridayHTML()}
    <div class="sec"><h2>أذكار ${pName(curPeriod)}</h2><span>${cityName()}</span></div>
    ${sessionCardHTML(curPeriod)}
    <div class="card" style="margin-top:10px">${sleepRowHTML()}${suraRowHTML('mulk')}</div>
    <div class="sec"><h2>القرآن</h2>${S.kh?`<span>اليوم ${ar(khToday().day)} من ${ar(S.kh.days)}</span>`:''}</div>
    <div class="card">${khCardHTML()}</div>
    <div class="sec"><h2>درع اليوم</h2><span>يحفظك حتى المساء</span></div>
    <div class="card">
      <button class="row" data-open="hisn">${ico(hisn)}<div class="rtext"><div style="display:flex;justify-content:space-between"><b>${hisn.name}</b><span class="rval">${ar(hn)} / ١٠٠</span></div><div class="bar"><i style="width:${Math.min(100,hn)}%;background:${hn>=100?'var(--accent)':hisn.tint}"></i></div></div>${chev}</button>
      ${shield.filter(a=>a.id!=='hisn').map(rowHTML).join('')}
    </div>
    <div class="sec"><h2>بعد الصلاة</h2><span>التسبيح · آية الكرسي</span></div>
    ${prayersHTML()}
    <div class="card" style="margin-top:10px">${mosqueRowHTML()}</div>
    <div class="sec"><h2>حصن المسلم</h2><button class="more" data-dua="">الكل</button></div>
    <div class="chips">${window.DUA_SECTIONS.map(x=>`<button data-dua="${x.id}"><div class="ico" style="--tint:${x.tint};background:${x.bg}">${icon(x.icon,x.tint)}</div><span>${x.t}</span></button>`).join('')}</div>
    <div class="sec"><h2>غِراس الجنة</h2></div>
    <div class="card">${garden.map(rowHTML).join('')}</div>
    <div class="sec"><h2>وقت الكرب</h2></div>
    <div class="card">${karb.map(rowHTML).join('')}</div>
    <div class="fbCard"><b>شكاوى ومقترحات</b><span>راسلنا على البريد المكتوب في صفحة غِراس على جوجل بلاي. نقرأ كل رسالة.</span></div>
    <div class="quote"><q>«أعددتُ لعبادي الصالحين ما لا عينٌ رأت، ولا أذنٌ سمعت، ولا خطر على قلب بشر»</q></div>
  </div>`;
  const F=window.makeFarm($('#homeFarm'),360,210); F.set(tot('palm'),false);
  $('#farmCard').onclick=()=>openWird('palm'); $('#setBtn').onclick=openSettings; $('#thBtn').onclick=toggleTheme; bindExtra($('#v-home'));
  $('#v-home').querySelectorAll('[data-season]').forEach(b=>b.onclick=()=>openSeason(b.dataset.season));
  $('#v-home').querySelectorAll('[data-fast]').forEach(b=>b.onclick=()=>{ const f=FS[b.dataset.fast]; infoSheet({name:f.title,icon:'moon',tint:'#8A5A12',bg:'#F6EEDB',hadith:f.hadith}); });
  bind($('#v-home'));
};

const MS=[
  {id:'p100',k:'palm',v:100,t:'١٠٠ نخلة',d:'أول بستان',i:'palm'},{id:'p1000',k:'palm',v:1000,t:'١٬٠٠٠ نخلة',d:'واحة في الجنة',i:'palm'},
  {id:'p10000',k:'palm',v:10000,t:'١٠٬٠٠٠ نخلة',d:'غابة من النخيل',i:'palm'},{id:'s7',k:'streak',v:7,t:'٧ أيام',d:'أسبوع متتالٍ',i:'clock'},
  {id:'s30',k:'streak',v:30,t:'٣٠ يومًا',d:'شهر من الذكر',i:'clock'},{id:'h7',k:'hisn',v:7,t:'٧ أيام حِرز',d:'ورد الحماية',i:'shield'},
  {id:'h30',k:'hisn',v:30,t:'٣٠ يوم حِرز',d:'ورد الحماية',i:'shield'},{id:'k100',k:'kanz',v:100,t:'١٠٠ كنز',d:'لا حول ولا قوة إلا بالله',i:'gem'},
  {id:'a1000',k:'alf',v:10000,t:'١٠٬٠٠٠ حسنة',d:'من ورد ألف حسنة',i:'lamp'}];
const msVal=m=> m.k==='palm'?tot('palm'):m.k==='streak'?(S.best||0):m.k==='hisn'?(S.hisnDays||0):m.k==='kanz'?tot('kanz'):m.k==='alf'?tot('alf')*10:0;
function checkMilestones(){ for(const m of MS){ if(!S.ms.includes(m.id) && msVal(m)>=m.v){ S.ms.push(m.id); save(); showBanner(m); break; } } }
function showBanner(m){ const b=document.createElement('div'); b.className='banner'; b.innerHTML=`<div class="medal">${icon(m.i,'#fff')}</div><div><b>ما شاء الله — ${m.t}</b><small>${m.d}${m.x?'':' · وصلتَ لمحطة جديدة'}</small></div>${m.id?shBtn({a:1,i:m.i,big:m.t,sub:m.d}):''}`; $('#app').appendChild(b); haptic(true); setTimeout(()=>{ b.style.transition='transform .4s,opacity .4s'; b.style.transform='translateY(-130%)'; b.style.opacity='0'; setTimeout(()=>b.remove(),450); },m.id?6000:3200); }

let farmMode='all', calOff=0;
/* تقويم الإنجاز الشهري: لون اليوم حسب نخل اليوم، ونقطة لأيام الذكر */
function calendarHTML(){
  const base=new Date(); base.setDate(1); base.setMonth(base.getMonth()+calOff);
  const y=base.getFullYear(), m=base.getMonth(), days=new Date(y,m+1,0).getDate(), lead=(new Date(y,m,1).getDay()+1)%7, today=dayKey();
  let active=0, palms=0, cells='';
  for(let i=0;i<lead;i++) cells+='<i></i>';
  for(let d=1; d<=days; d++){
    const dt=new Date(y,m,d), k=dayKey(dt), pv=k===S.day?cnt('palm'):(S.hist[k]||0), on=!!(S.act[k]||pv>0), fut=k>today;
    if(on) active++; palms+=pv;
    const lv=pv>=100?4:pv>=33?3:pv>0?2:on?1:0, h=hparts(dt);
    cells+=`<div class="cd l${lv} ${k===today?'today':''} ${fut?'fut':''}"><b>${ar(d)}</b><small>${h?ar(h.d):''}</small></div>`;
  }
  const head=['س','ح','ن','ث','ر','خ','ج'].map(x=>`<span>${x}</span>`).join('');
  const hm=(()=>{ try{ const a=hDate(new Date(y,m,1)).toLocaleDateString('ar-SA-u-ca-islamic-umalqura',{month:'long'}), b=hDate(new Date(y,m,days)).toLocaleDateString('ar-SA-u-ca-islamic-umalqura',{month:'long',year:'numeric'}); return a===b.split(' ')[0]?b:a+' – '+b; }catch(e){ return ''; } })();
  return `<div class="sec"><h2>سجل الذكر</h2><span>أطول سلسلة ${ar(S.best||0)} يوم</span></div>
  <div class="card cal"><div class="calTop"><button data-cal="-1" aria-label="الشهر السابق">${icon('chevronR')}</button><div><b>${base.toLocaleDateString('ar-EG',{month:'long',year:'numeric'})}</b><small>${hm}</small></div><button data-cal="1" aria-label="الشهر التالي" ${calOff>=0?'disabled':''}>${icon('chevronL')}</button></div>
  <div class="calGrid calHead">${head}</div><div class="calGrid">${cells}</div>
  <div class="calSum"><span><b>${ar(active)}</b> يوم ذكر</span><span><b>${ar(palms)}</b> نخلة هذا الشهر</span></div>
  <div class="calKey"><span>أقل</span><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>١٠٠+ نخلة</span></div></div>`;
}
RENDER.farm=function(){
  roll();
  const days=[...Array(7)].map((_,i)=>{ const d=new Date(); d.setDate(d.getDate()-(6-i)); return d; });
  const vals=days.map(d=>dayKey(d)===S.day?cnt('palm'):(S.hist[dayKey(d)]||0)), mx=Math.max(1,...vals);
  const n=farmMode==='all'?tot('palm'):cnt('palm');
  $('#v-farm').innerHTML=`<div class="scroll">
    <div class="lhead"><div><div class="sub">«الجنة قيعان، وغراسها ذكر الله»</div><h1>المزرعة</h1></div><button class="circleBtn" id="shareBtn" aria-label="شارك مزرعتك"><svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg></button></div>
    <div class="seg" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:12px"><button data-m="today" class="${farmMode==='today'?'on':''}">نخل اليوم</button><button data-m="all" class="${farmMode==='all'?'on':''}">كل المزرعة</button></div>
    <div class="farmCard" style="height:300px;margin-top:12px;cursor:default"><svg id="bigFarm"></svg>
      <div class="pill" style="bottom:12px;right:12px"><span>${farmMode==='all'?'إجمالي النخل':'نخل اليوم'}</span><b>${ar(n)}</b></div></div>
    <div class="stats"><div class="stat"><b>${ar(tot('kanz'))}</b><span>كنز الجنة</span></div><div class="stat"><b>${ar(S.hisnDays||0)}</b><span>يوم بحِرز</span></div><div class="stat"><b>${ar(S.best||0)}</b><span>أطول سلسلة</span></div></div>
    <div class="card" style="margin-top:12px;padding:14px 16px;display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:15px;font-weight:600">نخل آخر ٧ أيام</b><small style="font-size:12px;color:var(--muted)">${ar(vals.reduce((a,b)=>a+b,0))} نخلة</small></div>
      <div style="height:80px;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px;align-items:end">${vals.map((v,i)=>`<div style="height:${Math.max(4,v/mx*100)}%;background:${i===6?'var(--accent)':'var(--soft)'};border-radius:4px"></div>`).join('')}</div>
      <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px;font-size:11px;color:var(--muted);text-align:center">${days.map((d,i)=>`<span style="${i===6?'color:var(--accent-text);font-weight:600':''}">${d.toLocaleDateString('ar-EG',{weekday:'short'})}</span>`).join('')}</div>
    </div>
    ${calendarHTML()}
    ${S.kh?`<div class="sec"><h2>بستان الختمة</h2><span>${ar(juzDone(S.kh.page))} من ٣٠ جزءًا</span></div><button class="card kgCard" data-kh="1">${gardenHTML(S.kh.page)}<small>كل جزء تتمّه من ختمتك يغرس شجرة هنا</small></button>`:''}
    <div class="sec"><h2>محطاتك</h2><span>${ar(S.ms.length)} من ${ar(MS.length)}</span></div>
    <div class="msGrid">${MS.map(m=>{ const on=S.ms.includes(m.id), H=`<div class="medal">${icon(m.i)}</div><b>${m.t}</b><small>${m.d}</small>`; return on?`<button class="msItem on" data-sh="${shReg({a:1,i:m.i,big:m.t,sub:m.d})}" aria-label="شارك محطة ${m.t}">${H}<em>${SHI}شارك</em></button>`:`<div class="msItem">${H}</div>`; }).join('')}</div>
    <div style="margin:16px;display:flex;gap:10px"><button class="btn" id="plantBtn" style="flex:1">ازرع نخلة الآن</button><button class="btn ghost" id="shareBtn2" style="flex:1;height:52px;background:var(--card)">شارك مزرعتك</button></div>
  </div>`;
  const F=window.makeFarm($('#bigFarm'),360,300); F.set(n,false);
  $('#v-farm').querySelectorAll('[data-cal]').forEach(b=>b.onclick=()=>{ calOff+=+b.dataset.cal; const y=$('#v-farm .scroll').scrollTop; RENDER.farm(); $('#v-farm .scroll').scrollTop=y; });
  $('#v-farm').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{ farmMode=b.dataset.m; RENDER.farm(); });
  bindExtra($('#v-farm')); $('#plantBtn').onclick=()=>openWird('palm'); $('#shareBtn').onclick=$('#shareBtn2').onclick=shareFarm;
};

RENDER.list=function(){
  const g=k=>W.filter(a=>a.group===k).map(rowHTML).join('');
  const sesRow=p=>{ const d=sessDone(p), L=listOf(p).length; return `<button class="row" data-adhkar="${p}">${sesIco(p)}<div class="rtext"><b>أذكار ${pName(p)}</b><small>${p==='sleep'?`${ar(L)} ذكرًا قبل النوم`:`${adhFull()?'الكاملة':'المختصرة'} · ${ar(L)} ${L<=10?'أذكار':'ذكرًا'}`}</small></div>${d>=L?doneMark:`<span class="rval">${ar(d)} / ${ar(L)}</span>`}${chev}</button>`; };
  $('#v-list').innerHTML=`<div class="scroll">
    <div class="lhead"><div><div class="sub">كل الأوراد في مكان واحد</div><h1>الأوراد</h1></div></div>
    <div class="sec"><h2>أذكار اليوم والليلة</h2></div><div class="card">${sesRow('am')}${sesRow('pm')}${sesRow('sleep')}</div>
    <div class="sec"><h2>حصن المسلم</h2></div><div class="card"><button class="row" data-dua=""><div class="ico" style="--tint:#0F6E6E;background:#DDF0EF">${icon('book','#0F6E6E')}</div><div class="rtext"><b>أدعية المواقف</b><small>${ar(DUAN)} دعاءً في ${ar(window.DUA_SECTIONS.length)} بابًا: البيت، السفر، المرض، المطر…</small></div>${chev}</button></div>
    <div class="sec"><h2>وِردك الخاص</h2><span>${ar(DU.length)} ذكرًا تختار منها</span></div><div class="card">${freeRowHTML()}</div>
    <div class="sec"><h2>القرآن</h2></div><div class="card">${khCardHTML()}</div>
    <div class="sec"><h2>درع اليوم</h2></div><div class="card">${g('shield')}</div>
    <div class="sec"><h2>بعد الصلاة</h2></div>${prayersHTML()}<div class="card" style="margin-top:10px">${mosqueRowHTML()}</div>
    <div class="sec"><h2>غِراس الجنة</h2></div><div class="card">${g('garden')}</div>
    <div class="sec"><h2>وقت الكرب</h2></div><div class="card">${g('karb')}</div>
  </div>`;
  bind($('#v-list')); bindExtra($('#v-list'));
};

/* ================= sources page: كل المصادر والتنويهات في مكان واحد ================= */
const evCard=(title,h,src,grade)=>`<div class="ev" data-t="${title}"><header><b>${title}</b><span class="badge ${/^(صحيح|حسن|متفق)/.test(grade)?'':'soft'}">${grade}</span></header>${h?`<p>${h}</p>`:''}<small>${src}</small></div>`;
const plain=t=>t.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'');
const cut=(t,n)=>{ t=plain(t); return t.length<=n?t:t.slice(0,t.lastIndexOf(' ',n))+'…'; };
const srcRow=(title,txt,src,grade)=>`<div class="srow" data-t="${title}"><div><b>${title}</b>${txt?`<span>${cut(txt,70)}</span>`:''}<small>${src}</small></div><span class="badge ${/^(صحيح|حسن|متفق|القرآن)/.test(grade)?'':'soft'}">${grade==='القرآن الكريم'?'قرآن':grade}</span></div>`;
RENDER.ev=function(){
  const grp=(id,t,n,body)=>`<details class="sgrp" id="sg-${id}"><summary><b>${t}</b><span>${ar(n)}</span>${icon('chevronL')}</summary>${body}</details>`;
  const cards=(L,f)=>L.map(f).join(''), wc=a=>evCard(a.name,a.hadith,a.src,a.grade), zc=z=>evCard(z.title,z.fadl,z.src,z.grade);
  const G=k=>W.filter(a=>a.group===k), slp=SL.filter(z=>!['n_hmd','n_kbr'].includes(z.id)), seen=new Set(), ses=[...SES,...FULL].filter(z=>!seen.has(z.id)&&seen.add(z.id));
  const D=window.DUA_SECTIONS, seaL=Object.values(SEA).flatMap(x=>x.items);
  $('#v-ev').innerHTML=`<div class="scroll">
    <div class="lhead"><div><div class="sub">مصدر كل ذكر ودعاء ودرجته</div><h1>المصادر</h1></div><button class="circleBtn" id="setBtn2" aria-label="الإعدادات">${icon('gear','currentColor')}</button></div>
    <div class="sgrps">
    ${grp('ses','أذكار الصباح والمساء',ses.length,cards(ses,zc))}
    ${grp('sleep','أذكار النوم',slp.length,cards(slp,zc))}
    ${grp('shield','درع اليوم',G('shield').length,cards(G('shield'),wc))}
    ${grp('garden','غِراس الجنة',G('garden').length+window.GENERAL.length,cards(window.GENERAL,g=>evCard(g.title,g.hadith,g.src,g.grade))+cards(G('garden'),wc))}
    ${grp('pray','بعد الصلاة',2,evCard('التسبيح دبر الصلاة',T.hadith,T.src,T.grade)+evCard('آية الكرسي بعد الصلاة',T.kursi.hadith,T.kursi.src,T.kursi.grade))}
    ${grp('karb','وقت الكرب',G('karb').length,cards(G('karb'),wc))}
    ${grp('dua','حصن المسلم',DUAN,D.map(x=>`<h3>${x.t}</h3><div class="slist">${cards(x.items,i=>srcRow(i.w,i.t,i.src,i.grade))}</div>`).join(''))}
    ${grp('season','أدعية المواسم',seaL.length,Object.values(SEA).map(x=>`<h3>${x.t}</h3><div class="slist">${cards(x.items,i=>srcRow(i.w,i.t,i.src,i.grade))}</div>`).join(''))}
    ${grp('fast','الصيام المستحب',Object.keys(FS).length,cards(Object.values(FS),f=>evCard(f.title,f.hadith,f.src,f.grade)))}
    ${grp('free','المسبحة الحرّة',DU.length,`<div class="slist">${cards(DU,d=>srcRow(d.title,'',d.src,d.grade))}</div>`)}
    ${grp('quran','القرآن والختمة',5,Object.values(SURAS).map(x=>evCard(x.name,x.hadith,x.src,x.grade)).join('')+evCard('فضل قراءة القرآن','«اقرؤوا القرآن؛ فإنه يأتي يوم القيامة شفيعًا لأصحابه»','مسلم (804)','صحيح')+evCard('أجر الحرف','«مَن قرأ حرفًا من كتاب الله فله به حسنة، والحسنة بعشر أمثالها»','الترمذي (2910)','صحيح')+`<div class="ev"><header><b>نص المصحف</b></header><small>الرسم العثماني من <a href="#" id="tzl">مشروع تنزيل tanzil.net</a>، منسوخ كما هو دون تعديل (CC BY 3.0).</small></div>`)}
    </div>
    <div class="sec"><h2>تنويهات</h2></div>
    <div class="notes">
      <p>الرسومات والعدّادات رمزية للتشجيع والتذكير، والأجر عند الله، وحضور القلب مع الذكر هو الأصل.</p>
      <p>العدد مائة في غرس النخل، والكلمتين الثقيلتين، وجلاء القلب، والصلاة على النبي ﷺ، وكنز الجنة، وملء الميزان هدف للتشجيع، وليس عددًا واردًا لهذه الأذكار.</p>
      <p>أذكار الصباح والمساء المختصرة بترتيب الشيخ ابن باز، والكاملة وأدعية المواقف من أبواب «حصن المسلم» للشيخ سعيد بن وهف القحطاني، رحمهما الله.</p>
      <p>لم يثبت دعاء مخصوص لكل ليلة من رمضان؛ الوارد لليلة القدر هو «اللهم إنك عفو»، وما عداه من جوامع الدعاء.</p>
      <p>التاريخ الهجري بتقويم أم القرى، والعبرة بإعلان الرؤية في بلدك. ومواقيت الصلاة محسوبة للتذكير.</p>
    </div>
  </div>`;
  $('#setBtn2').onclick=openSettings; $('#tzl').onclick=e=>{ e.preventDefault(); openExt('https://tanzil.net'); };
};
function goSource(name){ showTab('ev'); const el=[...document.querySelectorAll('#v-ev [data-t]')].find(x=>x.dataset.t===name); if(!el) return; el.closest('details').open=true; setTimeout(()=>{ el.scrollIntoView({block:'center'}); el.classList.add('hit'); },60); }

/* ================= حصن المسلم + أدعية المواسم ================= */
const SEA=window.SEASONS, DUAN=window.DUA_SECTIONS.reduce((n,x)=>n+x.items.length,0);
let duaSec=null;
const duaCard=(i,sub)=>`<div class="zcard still"><header><b>${sub?sub+' · ':''}${i.w}</b>${i.n>1?`<span class="cntPill">${times(i.n)}</span>`:''}</header><p class="${i.t.length<60?'short':''}">${i.t}</p><footer class="hasSh"><span>${i.tip||''}</span>${shBtn({k:i.w,text:i.t,n:i.n,src:i.src})}</footer></div>`;
const duaNav=(t,lbl)=>`<div class="nav"><button class="back" id="dBack">${icon('chevronR')}<span>${lbl}</span></button><div class="ttl">${t}</div><div class="end"></div></div>`;
function openDua(id){
  const D=window.DUA_SECTIONS, v=$('#v-dua'), x=D.find(k=>k.id===id); duaSec=x?id:null; stack=[]; push('dua'); activeTap=null;
  if(x){ v.innerHTML=`${duaNav(x.t,'الأبواب')}<div class="scroll"><div class="sess">${x.items.map(i=>duaCard(i)).join('')}</div></div>`; $('#dBack').onclick=()=>openDua(); return; }
  const grid=()=>`<div class="dgrid">${D.map(k=>`<button data-dua="${k.id}"><div class="ico" style="--tint:${k.tint};background:${k.bg}">${icon(k.icon,k.tint)}</div><b>${k.t}</b><small>${k.items.length===2?'دعاءان':ar(k.items.length)+(k.items.length<=10?' أدعية':' دعاءً')}</small></button>`).join('')}</div>`;
  v.innerHTML=`${duaNav('حصن المسلم',backLabel())}<div class="scroll"><div class="dsearch"><input class="select" id="dq" type="search" placeholder="ابحث: سفر، مطر، مريض…" autocomplete="off"></div><div id="dl">${grid()}</div></div>`;
  $('#dBack').onclick=()=>showTab(tab); bindExtra(v);
  $('#dq').oninput=e=>{ const q=strip(e.target.value.trim()), L=q?D.flatMap(k=>k.items.filter(i=>strip(k.t+' '+i.w+' '+i.t).includes(q)).map(i=>duaCard(i,k.t))):null; $('#dl').innerHTML=L?(L.length?`<div class="sess">${L.join('')}</div>`:'<p class="disc" style="text-align:center">لا توجد نتائج</p>'):grid(); bindExtra(v); };
}
function openSeason(k){ const x=SEA[k]; if(!x) return; duaSec=null; push('dua'); activeTap=null;
  $('#v-dua').innerHTML=`${duaNav(x.t,backLabel())}<div class="scroll"><div class="sess">${x.items.map(i=>duaCard(i)).join('')}</div></div>`; $('#dBack').onclick=()=>showTab(tab); }

/* ================= counter ================= */
let cur=null, scene=null;
function openWird(id){ cur=BY[id]; curPeriod=period(); push('counter'); buildCounter(); }
function buildCounter(){
  const a=cur, v=$('#v-counter');
  v.innerHTML=`${navHTML(a.name,'c',{k:a.name,text:a.text,src:a.src})}
    <div class="dcard"><p class="dtext ${a.xlong?'xlong':a.long?'long':''}">${a.text}</p></div>
    ${a.period?`<div class="seg" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:10px"><button data-p="am" class="${curPeriod==='am'?'on':''}">الصباح</button><button data-p="pm" class="${curPeriod==='pm'?'on':''}">المساء</button></div>`:''}
    <div class="scene" id="cScene"><svg></svg></div>
    ${a.ms?`<div class="prog" id="cProg"><div class="track"></div><div class="fill" id="cFill"></div>${a.ms.map((m,i)=>`<div class="ms" data-v="${(i+1)*25}" style="right:${(i+1)*25}%"><i></i><em>${m}</em></div>`).join('')}</div>`:''}
    <div class="cmeta"><div class="cnum" id="cNum"></div><small id="cMeta"></small></div>
    <div class="controls"><button class="side" id="cUndo" aria-label="تراجع خطوة">${icon('undo')}</button><button class="tap" id="cTap">اذكر</button><button class="side ${S.prefs.hap?'on':''}" ${HAS_VIB?'':'style="visibility:hidden"'} id="cHap" aria-label="الاهتزاز" aria-pressed="${!!S.prefs.hap}">${icon('vibrate')}</button></div>`;
  scene=window.SCENES[a.scene](v.querySelector('#cScene svg'),{period:curPeriod});
  scene.update(cnt(a.id),a.target,false,{total:tot(a.id)});
  refreshCounter();
  $('#cBack').onclick=()=>showTab(tab); $('#cInfo').onclick=()=>infoSheet(a);
  $('#cTap').onclick=e=>{ e.stopPropagation(); doTap(); }; $('#cScene').onclick=doTap;
  $('#cUndo').onclick=()=>{ if(cnt(a.id)>0){ bump(a.id,-1); scene.update(cnt(a.id),a.target,false,{total:tot(a.id)}); refreshCounter(); } };
  $('#cHap').onclick=()=>{ S.prefs.hap=!S.prefs.hap; save(); $('#cHap').classList.toggle('on',S.prefs.hap); $('#cHap').setAttribute('aria-pressed',S.prefs.hap); if(S.prefs.hap) haptic(true); flash(S.prefs.hap?'الاهتزاز مفعّل':'الاهتزاز متوقف'); };
  v.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ curPeriod=b.dataset.p; buildCounter(); });
  activeTap=doTap;
}
function refreshCounter(){
  const a=cur, n=cnt(a.id); let num, meta=a.meta||'';
  if(a.id==='palm'){ num=`<b>${ar(n)}</b><span>نخلة اليوم</span>`; meta=`في مزرعتك ${ar(tot('palm'))} نخلة`; }
  else if(a.target===0) num=`<b>${ar(n)}</b>`;
  else num=`<b>${ar(n)}</b><span>/ ${ar(a.target)}</span>`;
  if(a.id==='alf') meta=`${ar(n*10)} حسنة بإذن الله · كل تسبيحة بعشر`;
  $('#cNum').innerHTML=num; $('#cMeta').textContent=meta;
  const f=$('#cFill'); if(f){ f.style.width=Math.min(100,n/a.target*100)+'%'; document.querySelectorAll('#cProg .ms').forEach(m=>m.classList.toggle('on',n/a.target*100>=+m.dataset.v)); }
}
function toast(host,txt,dark){ const t=document.createElement('div'); t.className='toast'+(dark?' dark':''); t.textContent=txt; host.appendChild(t); setTimeout(()=>t.remove(),1000); }
function doTap(){
  const a=cur; bump(a.id,1); const n=cnt(a.id);
  scene.update(n,a.target,true,{total:tot(a.id)}); refreshCounter(); haptic();
  const b=$('#cTap'); b.classList.add('press'); setTimeout(()=>b.classList.remove('press'),90);
  const lightScene=['four','kalimatan'].includes(a.scene)||(a.scene==='sayyid'&&curPeriod==='am');
  toast($('#cScene'), a.id==='palm'?'+١ نخلة':a.id==='alf'?'+١٠ حسنات':'+١', lightScene);
  if(a.target>0 && n===a.target){ haptic(true); if(a.id==='hisn'){ S.hisnDays=(S.hisnDays||0)+1; save(); checkMilestones(); } setTimeout(()=>doneSheet(a),500); }
}

/* ================= adhkar session ================= */
let sesP='am';
function openAdhkar(p){ sesP=p||period(); push('adhkar'); buildAdhkar(); }
function curItem(){ return listOf(sesP).find(z=>scnt(z,sesP)<z.n); }
function buildAdhkar(scrollToCur){
  const v=$('#v-adhkar'), d=sessDone(sesP), c=curItem(), L=listOf(sesP);
  v.innerHTML=`${navHTML('أذكار '+pName(sesP),'a')}
    <div class="seg" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:6px">${['am','pm','sleep'].map(p=>`<button data-sp="${p}" class="${sesP===p?'on':''}">${pName(p)}</button>`).join('')}</div>
    ${sesP==='sleep'?'':`<div class="lenPick" role="group" aria-label="طول الأذكار">${[['short','المختصرة',SES.length],['full','الكاملة',fullOf(sesP).length]].map(([k,l,n])=>`<button data-len="${k}" class="${S.prefs.adh===k?'on':''}">${l}<i>${ar(n)}</i></button>`).join('')}</div>`}
    <div class="sessTop"><div class="bar"><i style="width:${d/L.length*100}%;background:var(--accent)"></i></div><small>${ar(d)} / ${ar(L.length)}</small></div>
    <div class="scroll" id="aList" style="padding-bottom:0"><div class="sess">${sesP==='sleep'&&HAS_NOTIF&&S.prefs.notif.sleep?`<label class="slpRow"><div><b>وقت التذكير</b><small>${ishaNote()}</small></div><select class="select" id="aSleep" aria-label="وقت تذكير أذكار النوم">${sleepOpts()}</select></label>`:''}${L.map((z,i)=>{ const n=scnt(z,sesP), done=n>=z.n, txt=(sesP==='pm'&&z.pm)?z.pm:z.am;
      return `<div class="zwrap">${shBtn({k:sesP==='pm'&&z.titlePm||z.title,text:txt,n:z.n,src:z.src})}<button class="zcard ${done?'isdone':''} ${c&&c.id===z.id?'cur':''}" data-z="${i}"><header><b>${sesP==='pm'&&z.titlePm||z.title}</b><span class="cntPill">${done?'تم':ar(z.n-n)}</span></header>
      <p class="${txt.length<40?'short':''}">${txt}</p><footer><span>${z.fadl}</span>${z.n>1?`<small>${times(z.n)}${z.day?' في اليوم':''}</small>`:''}</footer></button></div>`; }).join('')}
      ${sesP==='sleep'?`<div class="card" style="margin:0">${suraRowHTML('mulk')}</div>`:''}
      <p class="disc" style="margin:4px 4px 8px">اضغط على الذكر بعد قوله${WEB?'':'، أو استخدم زرار الصوت للعدّ'}.</p></div></div>`;
  $('#aBack').onclick=()=>showTab(tab); const as=$('#aSleep'); if(as) as.onchange=e=>{ setSleep(e.target.value); flash('سيصلك التذكير '+fmtT(e.target.value)); };
  const [si,st,sb]=SES_STYLE[sesP];
  $('#aInfo').onclick=()=>infoSheet(sesP==='sleep'
    ? {name:'أذكار النوم',srcT:SL[0].title,icon:si,tint:st,bg:sb,hadith:SL[0].fadl,src:SL[0].src,grade:SL[0].grade,tip:'تُقال إذا أويت إلى فراشك. والسنة أن تنام على شقك الأيمن، وأن يكون «اللهم أسلمت وجهي إليك» آخر ما تقوله.'}
    : {name:'أذكار '+pName(sesP),srcT:SES[0].title,icon:si,tint:st,bg:sb,hadith:SES[0].fadl,src:SES[0].src,grade:SES[0].grade,tip:'وقت أذكار الصباح من الفجر، والمساء من العصر — والتطبيق يحددهما حسب مواقيت مدينتك.'});
  v.querySelectorAll('[data-sura]').forEach(b=>b.onclick=()=>openSura(b.dataset.sura));
  v.querySelectorAll('[data-len]').forEach(b=>b.onclick=()=>{ S.prefs.adh=b.dataset.len; save(); buildAdhkar(); $('#aList').scrollTop=0; });
  v.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{ sesP=b.dataset.sp; buildAdhkar(true); });
  v.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>sessTap(L[+b.dataset.z]));
  activeTap=()=>{ const z=curItem(); if(z) sessTap(z); };
  if(scrollToCur!==false){ const el=v.querySelector('.zcard.cur'); if(el&&scrollToCur) el.scrollIntoView({block:'center'}); }
}
function sessTap(z){
  const k=skey(z,sesP), n=S.c[k]||0; if(n>=z.n) return;
  roll(); touchStreak(); S.c[k]=n+1; if(z.shared){ S.tot[z.id]=(S.tot[z.id]||0)+1; if(z.id==='hisn'&&n+1===z.n) S.hisnDays=(S.hisnDays||0)+1; } else wadd('adh',1); save(); if(z.shared) checkMilestones(); haptic(n+1===z.n);
  const L=listOf(sesP), card=$(`#v-adhkar [data-z="${L.indexOf(z)}"]`), pill=card&&card.querySelector('.cntPill');
  if(n+1<z.n){ if(pill) pill.textContent=ar(z.n-n-1); card.classList.remove('pulse'); void card.offsetWidth; card.classList.add('pulse'); return; }
  const top=$('#aList').scrollTop; buildAdhkar(false); $('#aList').scrollTop=top;
  const nx=$('#v-adhkar .zcard.cur'); if(nx) setTimeout(()=>nx.scrollIntoView({behavior:'smooth',block:'center'}),120);
  if(sessDone(sesP)===L.length){ const [si,st,sb]=SES_STYLE[sesP]; setTimeout(()=>doneSheet(sesP==='sleep'
    ? {name:'أذكار النوم',icon:si,tint:st,bg:sb,doneT:'أتممت أذكار النوم',target:L.length,rewards:['«لن يزال عليك من الله حافظ»','تصبح على خير'],hadith:SL[0].fadl,src:SL[0].src,grade:SL[0].grade}
    : {name:'أذكار '+pName(sesP),icon:si,tint:st,bg:sb,doneT:'أتممت أذكار '+pName(sesP),target:L.length,rewards:['«تكفيك من كل شيء»','حفظك الله وبارك في يومك'],hadith:SES[3].fadl,src:SES[3].src,grade:SES[3].grade},true,L.length),400); }
}

/* ================= tasbeeh ================= */
let curPrayer='fajr';
function phaseOf(n){ let acc=0; for(let i=0;i<T.phases.length;i++){ const p=T.phases[i]; if(n<acc+p.n) return {i,in:n-acc}; acc+=p.n; } return {i:T.phases.length-1,in:1,done:true}; }
function openTasbeeh(k){ curPrayer=k||T.prayers.find(([p])=>prayerTotal(p)<100)?.[0]||'fajr'; push('tasbeeh'); buildTasbeeh(); }
function buildTasbeeh(){
  const v=$('#v-tasbeeh');
  v.innerHTML=`${navHTML('بعد الصلاة','t',{k:'التسبيح دبر الصلاة',text:T.phases.map(p=>p.t+(p.n>1?' ('+ar(p.n)+')':'')).join('\n'),src:T.src})}
    <div class="seg" role="tablist" style="grid-template-columns:repeat(5,minmax(0,1fr))">${T.prayers.map(([k,l])=>`<button role="tab" data-pr="${k}" class="${k===curPrayer?'on':''}">${l}</button>`).join('')}</div>
    <div class="phases" id="tPh"></div>
    <div class="ringWrap" id="tRing"><svg viewBox="0 0 260 260" aria-hidden="true"><circle cx="130" cy="130" r="112" style="fill:var(--card)"/><circle cx="130" cy="130" r="112" fill="none" style="stroke:var(--sep)" stroke-width="12"/><circle id="tArc" cx="130" cy="130" r="112" fill="none" style="stroke:var(--accent-text);transition:stroke-dasharray .3s" stroke-width="12" stroke-linecap="round" transform="rotate(-90 130 130)" stroke-dasharray="0 704"/></svg><div class="ringIn" id="tIn"></div></div>
    <div class="switchRow"><div><b>قرأت آية الكرسي</b><small>بعد كل صلاة مكتوبة</small></div><button class="sw" id="tKursi" role="switch" aria-label="قرأت آية الكرسي" aria-checked="${S.kursi[curPrayer]?'true':'false'}"></button></div>
    <div class="controls"><button class="side" id="tUndo" aria-label="تراجع خطوة">${icon('undo')}</button><button class="tap" id="tTap">اذكر</button><button class="side" id="tReset" aria-label="إعادة هذه الصلاة"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg></button></div>`;
  refreshTasbeeh();
  $('#tBack').onclick=()=>showTab(tab);
  $('#tInfo').onclick=()=>infoSheet({name:'التسبيح دبر الصلاة',icon:'list',tint:'#1E7A4C',bg:'#E3F0E7',hadith:T.hadith,src:T.src,grade:T.grade,tip:'٣٣ تسبيحة، ٣٣ تحميدة، ٣٣ تكبيرة، وتمام المائة: لا إله إلا الله وحده لا شريك له… العدّاد ينتقل تلقائيًا بين الأذكار.'});
  v.querySelectorAll('[data-pr]').forEach(b=>b.onclick=()=>{ curPrayer=b.dataset.pr; buildTasbeeh(); });
  const tapF=()=>{ const n=prayerTotal(curPrayer); if(n>=100) return; roll(); touchStreak(); S.tas[curPrayer]=n+1; wadd('tas',1); save(); const ph=phaseOf(n+1); haptic(ph.in===0||n+1===100); refreshTasbeeh();
    const b=$('#tTap'); b.classList.add('press'); setTimeout(()=>b.classList.remove('press'),90);
    if(n+1===100) setTimeout(()=>doneSheet({name:'التسبيح بعد '+T.prayers.find(p=>p[0]===curPrayer)[1],icon:'check',tint:'#1E7A4C',bg:'#E3F0E7',doneT:'أتممت المائة',target:100,rewards:['غُفرت الخطايا وإن كانت مثل زبد البحر'],hadith:T.hadith,src:T.src,grade:T.grade},true,100),400); };
  $('#tTap').onclick=e=>{ e.stopPropagation(); tapF(); }; $('#tRing').onclick=tapF; activeTap=tapF;
  $('#tUndo').onclick=()=>{ const n=prayerTotal(curPrayer); if(n>0){ S.tas[curPrayer]=n-1; wadd('tas',-1); save(); refreshTasbeeh(); } };
  $('#tReset').onclick=()=>{ if(!prayerTotal(curPrayer)) return; confirmSheet('إعادة العدّ؟','سيعود تسبيح '+T.prayers.find(p=>p[0]===curPrayer)[1]+' إلى الصفر','إعادة العدّ',()=>{ S.tas[curPrayer]=0; save(); refreshTasbeeh(); }); };
  $('#tKursi').onclick=()=>{ S.kursi[curPrayer]=!S.kursi[curPrayer]; save(); $('#tKursi').setAttribute('aria-checked',S.kursi[curPrayer]?'true':'false'); haptic(); };
}
function refreshTasbeeh(){
  const n=prayerTotal(curPrayer), ph=phaseOf(n);
  let acc=0; $('#tPh').innerHTML=T.phases.map((p,i)=>{ const done=Math.max(0,Math.min(p.n,n-acc)); acc+=p.n; const lbl=p.label||p.t.replace(/[ً-ْ]/g,''); return `<div class="ph ${done>=p.n?'ok':''} ${i===ph.i&&!ph.done?'cur':''}"><b>${lbl}</b><span>${ar(done)} / ${ar(p.n)}</span></div>`; }).join('');
  $('#tArc').setAttribute('stroke-dasharray',`${(n/100*703.7).toFixed(1)} 704`);
  const p=T.phases[ph.i];
  $('#tIn').innerHTML = n>=100 ? `<span class="ph1">تمّت المائة</span><b>${ar(100)}</b><small>تقبّل الله</small>` : `<span class="ph1 ${p.n===1?'long':''}">${p.t}</span><b>${ar(ph.in)}</b><small>من ${ar(p.n)} · الإجمالي ${ar(n)} / ${ar(100)}</small>`;
  $('#tTap').disabled = n>=100;
}

/* ================= sheets ================= */
function sheet(html,onReady){ const h=$('#sheetHost'); h.innerHTML=`<div class="sheetBg"><div class="sheet" role="dialog"><div class="grab"></div>${html}</div></div>`; const bg=h.firstChild; bg.onclick=e=>{ if(e.target===bg) closeSheet(); }; h.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeSheet); if(onReady) onReady(h); }
function closeSheet(){ $('#sheetHost').innerHTML=''; }
function hadithBlock(a){ return `<div class="ev" style="margin:0"><header><b style="color:var(--muted);font-size:13px">الفضل</b></header><p>${a.hadith}</p></div>`; }
const bigIco=a=>`<div class="bigIco ico" style="--tint:${a.tint};background:${a.bg};width:64px;height:64px;border-radius:32px">${icon(a.icon,a.tint)}</div>`;
function infoSheet(a){ sheet(`<div class="shead">${bigIco(a)}<h2>${a.name}</h2></div>${hadithBlock(a)}${a.tip?`<div class="hint" style="color:var(--ink);font-size:13.5px">${a.tip}</div>`:''}<button class="btn" data-close>حسنًا</button><button class="btn ghost" id="iSrc">المصدر</button>`,h=>{ h.querySelector('#iSrc').onclick=()=>goSource(a.srcT||a.name); }); }
function doneSheet(a,isAlt,n){
  n = n ?? cnt(a.id);
  sheet(`<div class="shead">${bigIco(a)}<h2>${a.doneT||'أتممت الورد'}</h2><span>${ar(n)} / ${ar(a.target)} · ${a.name}</span></div>
    ${a.rewards?`<div class="rewards ${a.rewards.length<3?'one':''}">${a.rewards.map(r=>`<div>${r}</div>`).join('')}</div>`:''}
    ${hadithBlock(a)}
    <button class="btn" data-home>تم</button><button class="btn soft" data-sh="${shReg({a:1,i:a.icon,big:a.doneT||'أتممت الورد',sub:((a.doneT||'').includes(a.name)?'':a.name+(n>1?' · '+times(n):''))})}">${SHI}شارك إنجازك</button><button class="btn ghost" data-close>${a.fixed===false||isAlt?'متابعة':'زيادة في الخير'}</button>`,h=>{ h.querySelector('[data-home]').onclick=()=>{ closeSheet(); showTab(tab); maybeReview(); }; });
}

/* طلب تقييم داخل التطبيق: مرة واحدة بعد ٧ أيام ذكر على الأقل */
function maybeReview(){ const RV=Cap.InAppReview; if(!RV||S.reviewAsked) return; if(Object.keys(S.act||{}).length<7) return; S.reviewAsked=dayKey(); save(); setTimeout(()=>{ try{ RV.requestReview(); }catch(e){} },800); }
const PLAY_URL='https://play.google.com/store/apps/details?id=com.erakis.ghiras';
function openExt(url){ try{ window.location.href=url; }catch(e){} }

/* ================= settings ================= */
const NOTIF_LABELS=[['am','أذكار الصباح','بعد الفجر بـ ٢٠ دقيقة'],['hisn','ورد الحماية','بعد الشروق — ١٠٠ مرة'],['pm','أذكار المساء','بعد العصر بـ ٢٠ دقيقة'],['sleep','أذكار النوم','في الوقت الذي تختاره بالأسفل'],['fast','تذكير الصيام','الساعة ٨ مساء اليوم السابق: الاثنين والخميس، الأيام البيض، عرفة، عاشوراء'],['prayer','التسبيح بعد الصلاة','بعد كل صلاة بـ ١٠ دقائق'],['palm','مزرعتك','تذكير بغرس النخل ظهرًا وليلًا'],['dhikr','ذكر خفيف','٣ مرات يوميًا بفضل ذكر مختلف'],['friday','يوم الجمعة','سورة الكهف والصلاة على النبي ﷺ'],['hilal','أول الشهر الهجري','دعاء رؤية الهلال بعد مغرب ليلة أول الشهر'],['season','المواسم','ليالي العشر من رمضان، عشر ذي الحجة، ويوم عرفة'],['weekly','ملخص الأسبوع','كم نخلة زرعت هذا الأسبوع']];
const fmtT=t=>{ const [h,m]=t.split(':').map(Number), d=new Date(); d.setHours(h,m,0,0); return d.toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'}); };
const nativeNotifHTML=sw=>`<div class="lbl">التذكيرات</div>
    <div class="listGroup">${NOTIF_LABELS.map(([k,l,d])=>`<div class="lrow"><div><b>${l}</b><small>${d}</small></div>${sw('n_'+k,S.prefs.notif[k])}</div>`).join('')}</div>
    ${WEB?'':`<div class="listGroup hidden" id="sExactG"><button class="lrow row" id="sExact" style="padding:11px 14px"><div><b>تذكير في وقته بالضبط</b><small>قد يؤخر أندرويد التذكير دقائق؛ اسمح لغِراس بالتنبيهات الدقيقة</small></div>${chev}</button></div>
    <div class="lbl">صوت التذكيرات</div>
    <div class="seg wide" style="grid-template-columns:repeat(2,minmax(0,1fr))">${[['drop','صوت غِراس (قطرة ماء)'],['phone','صوت الموبايل']].map(([k,l])=>`<button data-ns="${k}" class="${(S.prefs.nsound||'drop')===k?'on':''}">${l}</button>`).join('')}</div>`}
    <div class="lbl">وقت تذكير أذكار النوم</div>
    <select class="select" id="sSleep">${sleepOpts()}</select><p class="disc" style="margin:0">${ishaNote()}</p>`;
function openSettings(){
  const sw=(id,on)=>`<button class="sw" id="${id}" role="switch" aria-checked="${!!on}"></button>`;
  sheet(`<div class="shead"><h2>الإعدادات</h2></div>
    <div class="lbl">المظهر</div>
    <div class="seg wide" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[['auto','تلقائي'],['light','فاتح'],['dark','داكن']].map(([k,l])=>`<button data-th="${k}" class="${S.prefs.theme===k?'on':''}">${l}</button>`).join('')}</div>
    <div class="lbl">المدينة (لمواقيت الصلاة${HAS_NOTIF?' والتذكيرات':''})</div>
    <select class="select" id="sCity">${window.CITIES.map(c=>`<option value="${c[0]}" ${c[0]===S.prefs.city?'selected':''}>${c[1]}</option>`).join('')}</select>
    ${WEB?(window.GH_PUSH?window.GH_PUSH.html(nativeNotifHTML(sw)):''):nativeNotifHTML(sw)}
    ${GN?`<div class="lbl">الشاشة الرئيسية</div>
    <div class="listGroup"><button class="lrow row" id="sPin" style="padding:11px 14px"><div><b>أضف ودجت غِراس</b><small>نخل اليوم وسلسلتك على شاشة موبايلك، وضغطة تفتح العدّاد</small></div>${chev}</button></div>`:''}
    <div class="lbl">حجم خط الأذكار</div>
    <div class="seg wide" style="grid-template-columns:repeat(4,minmax(0,1fr))">${[[0.9,'صغير'],[1,'عادي'],[1.15,'كبير'],[1.3,'أكبر']].map(([k,l])=>`<button data-fs="${k}" class="${(S.prefs.fs||1)==k?'on':''}">${l}</button>`).join('')}</div>
    <div class="fsPrev">سُبْحَانَ اللهِ وَبِحَمْدِهِ، سُبْحَانَ اللهِ العَظِيمِ</div>
    <div class="lbl">أذكار الصباح والمساء</div>
    <div class="seg wide" style="grid-template-columns:repeat(2,minmax(0,1fr))">${[['short','المختصرة'],['full','الكاملة']].map(([k,l])=>`<button data-ad="${k}" class="${S.prefs.adh===k?'on':''}">${l}</button>`).join('')}</div>
    <div class="lbl">التاريخ الهجري</div>
    <div class="seg wide" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[[-1,'−١ يوم'],[0,'أم القرى'],[1,'+١ يوم']].map(([k,l])=>`<button data-ho="${k}" class="${(S.prefs.hOff||0)==k?'on':''}">${l}</button>`).join('')}</div>
    <p class="disc" style="margin:-4px 6px 0" id="hPrev">${hijri()} — عدّله إن اختلف عن بلدك</p>
    <div class="lbl">العدّ</div>
    <div class="listGroup">${HAS_VIB?`<div class="lrow"><div><b>الاهتزاز</b><small>اهتزاز خفيف مع كل ذكر</small></div>${sw('sHap',S.prefs.hap)}</div>`:''}
      <div class="lrow"><div><b>صوت النقر</b><small>صوت هادئ مع كل ذكر</small></div>${sw('sSnd',S.prefs.sound)}</div>
      ${WEB?'':`<div class="lrow"><div><b>العدّ بزرار الصوت</b><small>عدّ الذكر بزراري رفع وخفض الصوت</small></div>${sw('sVol',S.prefs.vol)}</div>`}</div>
    <div class="lbl">بياناتك</div>
    <div class="listGroup">${GN?`<div class="lrow"><div><b>نسخ تلقائي</b><small>تدخل بياناتك في نسخة أندرويد الاحتياطية على حسابك في Google، وترجع لو غيّرت موبايلك</small></div>${sw('sCloud',S.prefs.cloud!==false)}</div>`:''}<button class="lrow row" id="sExp" style="padding:11px 14px"><div><b>نسخة احتياطية</b><small>انسخ بياناتك واحفظها في مكان آمن</small></div>${chev}</button>
      <button class="lrow row" id="sImp" style="padding:11px 14px"><div><b>استعادة نسخة</b><small>الصق النسخة الاحتياطية لاسترجاع مزرعتك</small></div>${chev}</button>
      <button class="lrow row" id="sOnb" style="padding:11px 14px"><div><b>جولة التعريف</b><small>اعرض شاشات الترحيب مرة أخرى</small></div>${chev}</button></div>
    <div class="lbl">تواصل معنا</div>
    <div class="listGroup">${WEB?'':`<button class="lrow row" id="sMail" style="padding:11px 14px"><div><b>راسلنا واقترح</b><small>ملاحظة، خطأ، أو فكرة تحب نضيفها</small></div>${chev}</button>`}
      <button class="lrow row" id="sShareApp" style="padding:11px 14px"><div><b>شارك غِراس</b><small>«الدالّ على الخير كفاعله»</small></div>${chev}</button>${WEB?'':`<button class="lrow row" id="sRate" style="padding:11px 14px"><div><b>قيّم التطبيق</b><small>تقييمك يساعد غيرك يلاقيه</small></div>${chev}</button>`}</div>
    <p class="disc" style="margin:0">التطبيق يعمل دون إنترنت، وبياناتك محفوظة على جهازك. · الإصدار ${APP_VERSION}</p>
    <button class="btn danger" id="sZero">تصفير عدّادات اليوم</button><button class="btn danger" id="sReset">مسح كل البيانات بما فيها المزرعة</button><button class="btn" data-close>تم</button>`,h=>{
      h.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{ S.prefs.theme=b.dataset.th; save(); applyTheme(); h.querySelectorAll('[data-th]').forEach(x=>x.classList.toggle('on',x===b)); });
      h.querySelector('#sCity').onchange=e=>{ S.prefs.city=e.target.value; save(); scheduleAll(); };
      if(WEB&&window.GH_PUSH) window.GH_PUSH.bind(h,()=>{ if(h.querySelector('#pOn')) openSettings(); },flash,scheduleAll);
      const hasN=!!h.querySelector('#n_am');
      if(hasN) NOTIF_LABELS.forEach(([k])=>h.querySelector('#n_'+k).onclick=async e=>{ const b=e.currentTarget; S.prefs.notif[k]=!S.prefs.notif[k]; save(); b.setAttribute('aria-checked',S.prefs.notif[k]); await ensureNotifPerm(); scheduleAll(); });
      const tg=(id,key)=>{ const el=h.querySelector(id); if(el) el.onclick=e=>{ S.prefs[key]=!S.prefs[key]; save(); e.currentTarget.setAttribute('aria-checked',S.prefs[key]); if(key==='vol') setupVolume(); }; };
      const pin=h.querySelector('#sPin'); if(pin) pin.onclick=async()=>{ pushNative(); let ok=false; try{ ok=(await GN.pinWidget()).ok; }catch(e){} if(!ok) flash('اضغط مطولًا على شاشة موبايلك ثم اختر الأدوات'); };
      if(LN) exactOK().then(ok=>{ const g=h.querySelector('#sExactG'); if(g&&!ok) g.classList.remove('hidden'); }); if(!WEB) h.querySelector('#sExact').onclick=async()=>{ try{ await LN.changeExactNotificationSetting(); }catch(e){} if(await exactOK()) h.querySelector('#sExactG').classList.add('hidden'); scheduleAll(); };
      const sc=h.querySelector('#sCloud'); if(sc) sc.onclick=()=>{ S.prefs.cloud=S.prefs.cloud===false; save(); pushNative(); sc.setAttribute('aria-checked',S.prefs.cloud); };
      h.querySelectorAll('[data-ad]').forEach(b=>b.onclick=()=>{ S.prefs.adh=b.dataset.ad; save(); h.querySelectorAll('[data-ad]').forEach(x=>x.classList.toggle('on',x===b)); if(!stack.length) RENDER[tab](); });
      tg('#sHap','hap'); tg('#sSnd','sound'); tg('#sVol','vol');
      if(hasN) h.querySelector('#sSleep').onchange=e=>setSleep(e.target.value);
      h.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{ S.prefs.fs=+b.dataset.fs; save(); applyFs(); h.querySelectorAll('[data-fs]').forEach(x=>x.classList.toggle('on',x===b)); });
      h.querySelectorAll('[data-ho]').forEach(b=>b.onclick=()=>{ S.prefs.hOff=+b.dataset.ho; save(); h.querySelectorAll('[data-ho]').forEach(x=>x.classList.toggle('on',x===b)); h.querySelector('#hPrev').textContent=hijri()+' — عدّله إن اختلف عن بلدك'; scheduleAll(); });
      if(!WEB) h.querySelector('#sMail').onclick=()=>openExt('mailto:?subject='+encodeURIComponent('غراس — اقتراح')+'&body='+encodeURIComponent('\n\n—\nالإصدار '+APP_VERSION));
      h.querySelector('#sShareApp').onclick=()=>{ const text='تطبيق غِراس — كل «سبحان الله العظيم وبحمده» تغرس لك نخلة في الجنة، مع أذكار الصباح والمساء والنوم وحصن المسلم\n'+(WEB?window.GH_WEB:PLAY_URL); try{ if(Cap.Share) Cap.Share.share({title:'غِراس',text}); else if(navigator.share) navigator.share({text}); }catch(e){} };
      if(!WEB) h.querySelector('#sRate').onclick=()=>{ if(Cap.InAppReview){ try{ Cap.InAppReview.requestReview(); return; }catch(e){} } openExt(PLAY_URL); };
      h.querySelector('#sExp').onclick=exportData; h.querySelector('#sImp').onclick=importData; h.querySelector('#sOnb').onclick=()=>{ closeSheet(); showOnboarding(); };
      h.querySelectorAll('[data-ns]').forEach(b=>b.onclick=()=>{ S.prefs.nsound=b.dataset.ns; save(); h.querySelectorAll('[data-ns]').forEach(x=>x.classList.toggle('on',x===b)); if(b.dataset.ns==='drop'){ try{ new Audio('sounds/ghiras_drop.wav').play(); }catch(e){} } scheduleAll(); });
      h.querySelector('#sZero').onclick=()=>confirmSheet('تصفير عدّادات اليوم؟','ستعود كل عدّادات اليوم إلى الصفر، ويبقى نخل مزرعتك محفوظًا كما هو.','تصفير',()=>{ S.c={}; S.tas={}; S.kursi={}; save(); showTab(tab); });
      h.querySelector('#sReset').onclick=()=>confirmSheet('هل أنت متأكد من مسح كل البيانات؟','سيُمسح كل النخل في مزرعتك ('+ar(tot('palm'))+' نخلة) والسلسلة والمحطات والختمة، ولا يمكن التراجع. يمكنك أخذ نسخة احتياطية أولًا.','مسح كل البيانات',()=>{ const p=S.prefs; S=fresh(); S.prefs=p; S.onboarded=true; save(); showTab('home'); },true);
    });
}
function exportData(){
  const code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  sheet(`<div class="shead"><h2>نسخة احتياطية</h2><span>احفظ هذا الكود في ملاحظاتك أو أرسله لنفسك</span></div><textarea class="code" readonly id="xCode">${code}</textarea><button class="btn" id="xCopy">نسخ الكود</button>${Cap.Share?'<button class="btn ghost" id="xShare">مشاركة</button>':''}<button class="btn ghost" data-close>إغلاق</button>`,h=>{
    h.querySelector('#xCopy').onclick=async()=>{ try{ await navigator.clipboard.writeText(code); h.querySelector('#xCopy').textContent='تم النسخ'; }catch(e){ const t=h.querySelector('#xCode'); t.select(); } };
    const s=h.querySelector('#xShare'); if(s) s.onclick=()=>{ try{ Cap.Share.share({title:'نسخة غِراس الاحتياطية',text:code}); }catch(e){} };
  });
}
function importData(){
  sheet(`<div class="shead"><h2>استعادة نسخة</h2><span>الصق كود النسخة الاحتياطية</span></div><textarea class="code" id="iCode" placeholder="الصق الكود هنا"></textarea><div class="hint" id="iMsg" style="display:none"></div><button class="btn" id="iGo">استعادة</button><button class="btn ghost" data-close>إلغاء</button>`,h=>{
    h.querySelector('#iGo').onclick=()=>{ try{ const o=JSON.parse(decodeURIComponent(escape(atob(h.querySelector('#iCode').value.trim())))); if(!o||!o.tot) throw 0; S=o; save(); pushNative(); location.reload(); }catch(e){ const m=h.querySelector('#iMsg'); m.style.display='flex'; m.textContent='الكود غير صحيح — تأكد أنك نسخته كاملًا.'; } };
  });
}

/* ================= notifications ================= */
const LN=Cap.LocalNotifications;
async function ensureNotifPerm(){ if(!LN) return false; try{ let p=await LN.checkPermissions(); if(p.display!=='granted') p=await LN.requestPermissions(); return p.display==='granted'; }catch(e){ return false; } }
const DHIKR_ROT=['alf','kalimatan','four','istighfar','sea','kanz','hamd','salat','palm'];
let chOK=false;
async function ensureChannels(){ if(chOK||!LN||!LN.createChannel) return; try{ await LN.createChannel({id:'ghiras_drop',name:'تذكيرات غِراس',description:'بصوت قطرة الماء',importance:4,sound:'ghiras_drop.wav',vibration:true,visibility:1}); await LN.createChannel({id:'ghiras_default',name:'تذكيرات غِراس (صوت الموبايل)',importance:4,vibration:true,visibility:1}); chOK=true; }catch(e){} }
/* بدون إذن «التنبيهات الدقيقة» تفتح الإضافة صفحة إعدادات النظام مع كل جدولة؛ نجدول تذكيرًا عاديًا بدلًا من ذلك */
async function exactOK(){ try{ return (await LN.checkExactNotificationSetting()).exact_alarm==='granted'; }catch(e){ return false; } }
async function scheduleAll(){
  if(!LN) return;
  try{
    const pend=await LN.getPending(); if(pend.notifications.length) await LN.cancel({notifications:pend.notifications.map(n=>({id:n.id}))});
    const perm=await LN.checkPermissions(); if(perm.display!=='granted') return;
    await ensureChannels(); const exact=await exactOK(), drop=(S.prefs.nsound||'drop')==='drop';
    const N=S.prefs.notif, list=[], now=new Date(), add=(id,at,title,body,open)=>{ if(at>now) list.push(Object.assign({id,title,body,isExactNotification:exact,schedule:{at,allowWhileIdle:true},extra:{open},smallIcon:'ic_stat_icon',iconColor:'#1E7A4C',channelId:drop?'ghiras_drop':'ghiras_default'},drop?{sound:'ghiras_drop.wav'}:{})); };
    const atH=(d,h,m)=>{ const x=new Date(d); x.setHours(h,m,0,0); return x; }, plus=(t,min)=>new Date(t.getTime()+min*60000);
    for(let i=0;i<(WEB?14:6);i++){
      const d=new Date(); d.setDate(d.getDate()+i); const t=window.Prayer.day(d,S.prefs.city), b=(i+1)*100;
      if(N.am) add(b+1,plus(t.fajr,20),'أذكار الصباح','أصبحنا وأصبح الملك لله — ابدأ يومك بأذكار الصباح','adhkar-am');
      if(N.hisn) add(b+2,plus(t.sunrise,30),'ورد الحماية','لا إله إلا الله وحده لا شريك له… ١٠٠ مرة: حِرز من الشيطان حتى تُمسي','hisn');
      if(N.pm) add(b+3,plus(t.asr,20),'أذكار المساء','أمسينا وأمسى الملك لله — حان وقت أذكار المساء','adhkar-pm');
      if(N.sleep){ const [sh,sm]=(S.prefs.sleepAt||'21:00').split(':').map(Number); let at=atH(d,sh,sm); if(sh<4) at.setDate(at.getDate()+1); const ish=plus(t.isha,10); if(at<ish) at=ish; add(b+4,at,'أذكار النوم','باسمك ربي وضعت جنبي — لا تنم قبل أذكار النوم','adhkar-sleep'); }
      if(N.fast){ const tm=new Date(d); tm.setDate(tm.getDate()+1); const f=fastsFor(tm), st=seasonStartFor(tm);
        if(f.length){ const k=f[0][0]; add(b+50,atH(d,20,0),'غدًا '+f.map(x=>x[1]).join(' · '),'انوِ الصيام من الليلة — '+FS[k].hadith,'fast-'+k); }
        else if(st&&!(N.hilal&&st[0]!=='shawwal')) add(b+51,atH(d,20,0),FS[st[0]].title,st[1]+' — '+FS[st[0]].hadith,'fast-'+st[0]); }
      if(N.prayer) T.prayers.forEach(([k,l],j)=>add(b+10+j,plus(t[k],10),'التسبيح بعد '+l,'سبحان الله ٣٣، الحمد لله ٣٣، الله أكبر ٣٣، وتمام المائة','tas-'+k));
      if(N.palm){ add(b+20,atH(d,13,30),'مزرعتك في الجنة',`فيها ${ar(tot('palm'))} نخلة — سبحان الله العظيم وبحمده تغرس لك نخلة جديدة`,'palm');
        add(b+21,atH(d,21,15),'نخلة قبل النوم','سبحان الله العظيم وبحمده — ازرع نخلة في مزرعتك قبل أن تنام','palm'); }
      if(N.dhikr) [10,16,19].forEach((h,j)=>{ const a=BY[DHIKR_ROT[(i*3+j)%DHIKR_ROT.length]]; add(b+30+j,atH(d,h,j===2?45:0),a.name,`${a.text.replace(/[ً-ْ]/g,'')} — ${a.short}`,a.id); });
      if(S.kh && S.kh.at && S.kh.at!=='off' && S.kh.page<QP){ const [kh,km]=S.kh.at.split(':').map(Number); const kd=i===0?khToday():null; add(b+60,atH(d,kh,km),'وِرد الختمة',kd?(kd.done?'أتممت وِرد اليوم — زد إن استطعت':`وِردك اليوم: صفحات ${ar(kd.from)}–${ar(kd.to)}`):`وِردك اليوم حوالي ${ar(Math.ceil((QP-S.kh.page)/Math.max(1,S.kh.days-daysBetween(S.kh.start,dayKey())-i)))} صفحة`,'quran'); }
      if(N.friday && d.getDay()===5) add(b+40,atH(d,10,30),'يوم الجمعة','سورة الكهف، والإكثار من الصلاة على النبي ﷺ','sura-kahf');
      if(N.weekly && i<7 && d.getDay()===5){ const wk=[...Array(7)].reduce((s,_,k)=>{ const x=new Date(); x.setDate(x.getDate()-k); return s+(dayKey(x)===S.day?cnt('palm'):(S.hist[dayKey(x)]||0)); },0); add(b+41,atH(d,20,0),'ملخص أسبوعك',`زرعت ${ar(wk)} نخلة هذا الأسبوع — ومزرعتك فيها ${ar(tot('palm'))} نخلة`,'palm'); }
    }
    /* الهلال والمواسم: تُجدول لثلاثة أشهر قادمة حتى لو لم يُفتح التطبيق */
    if(N.hilal||N.season) for(let i=0;i<95;i++){
      const d=addDays(new Date(),i), h=hparts(d), n=hparts(addDays(d,1)), t=window.Prayer.day(d,S.prefs.city), b=2000+i*5; if(!h||!n) break;
      if(N.hilal&&n.d===1) add(b,plus(t.maghrib,10),'هلال شهر '+HM[n.m-1],'اللهم أهلّه علينا باليُمن والإيمان، والسلامة والإسلام، ربي وربك الله','season-hilal');
      if(N.season){
        if(n.m===9&&n.d>=21) add(b+1,plus(t.isha,45),`ليلة ${ar(n.d)} من رمضان`,'اللهم إنك عفوّ تحب العفو فاعفُ عني','season-ramadan');
        if(h.m===12&&h.d<=8) add(b+2,atH(d,12,15),`عشر ذي الحجة · اليوم ${ar(h.d)}`,'الله أكبر، الله أكبر، لا إله إلا الله، والله أكبر، الله أكبر، ولله الحمد','season-dhul');
        if(h.m===12&&h.d===9) add(b+3,atH(d,13,0),'يوم عرفة','«خير الدعاء دعاء يوم عرفة» — لا إله إلا الله وحده لا شريك له','season-arafah');
      }
    }
    if(list.length||WEB) await LN.schedule({notifications:list});
  }catch(e){ console.log('notif',e); }
}
if(LN){ try{ LN.addListener('localNotificationActionPerformed',a=>{ closeSheet(); route(a.notification&&a.notification.extra&&a.notification.extra.open); }); }catch(e){} }

/* ================= volume buttons ================= */
let volHandle=null;
async function setupVolume(){
  const VB=Cap.VolumeButtons; if(!VB) return;
  try{ if(volHandle){ await volHandle.remove(); volHandle=null; }
    if(S.prefs.vol) volHandle=await VB.addListener('volumeButtonPressed',()=>{ if(activeTap && !$('#sheetHost').innerHTML && stack.length) activeTap(); }); }catch(e){}
}

/* ================= share card: صورة لأي ذكر أو دعاء أو إنجاز، واسم التطبيق أسفلها ================= */
const SHARE_URL='https://erakisstore-droid.github.io/ghiras-app/';
const loadImg=src=>new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=src; });
const svgImg=xml=>loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml));
async function farmImg(palms){
  const t=document.createElementNS('http://www.w3.org/2000/svg','svg'); t.setAttribute('xmlns','http://www.w3.org/2000/svg'); t.setAttribute('width','1080'); t.setAttribute('height','540');
  t.style.cssText='position:fixed;left:-3000px;top:0'; document.body.appendChild(t);
  try{ window.makeFarm(t,360,180).set(palms,false); t.querySelectorAll('.drift,.birds,.flow').forEach(e=>e.removeAttribute('class')); t.removeAttribute('style'); return await svgImg(new XMLSerializer().serializeToString(t)); } finally{ t.remove(); }
}
function wrapText(g,text,max){
  const out=[]; text.split('\n').forEach(par=>{ let line=''; par.trim().split(/\s+/).forEach(w=>{ const n=line?line+' '+w:w; if(line&&g.measureText(n).width>max){ out.push(line); line=w; } else line=n; }); if(line) out.push(line); }); return out;
}
async function shareImage(o){
  const W=1080, UI='GhirasUI, "IBM Plex Sans Arabic", sans-serif', Q='GhirasQ, Amiri, serif', BAND=330, FOOT=150;
  try{ await Promise.all([document.fonts.load('700 60px GhirasQ','بسم'),document.fonts.load('500 40px GhirasUI','غراس'),document.fonts.load('600 40px GhirasUI','غراس'),document.fonts.load('700 40px GhirasUI','غراس')]); }catch(e){}
  const c=document.createElement('canvas'), g=c.getContext('2d'); let H=1350, L=[], fs=0, lh=0;
  const src=o.src?String(o.src).split(' — ')[0]:'', cnt=o.n>1?times(o.n):'';
  const top=o.k?190:120, below=(cnt?64:0)+(src?56:0)+40;
  if(!o.a){ /* الخط يصغر مع طول النص، ثم تطول الصورة عند الحاجة */
    const fit=h=>{ for(fs=96;fs>=44;fs-=4){ g.font=`700 ${fs}px ${Q}`; lh=fs*1.85; L=wrapText(g,o.text,W-150); if(L.length*lh<=h-top-below-BAND-FOOT) return true; } return false; };
    H=[1350,1620,1920].find(fit); if(!H){ fs=44; lh=fs*1.85; g.font=`700 ${fs}px ${Q}`; L=wrapText(g,o.text,W-150); H=Math.ceil(top+below+BAND+FOOT+L.length*lh); }
  }
  c.width=W; c.height=H; g.direction='rtl'; g.textAlign='center'; g.textBaseline='alphabetic';
  const bgc=o.a?['#2A8A5A','#15573D']:['#F8F6EE','#F1F3E4'], fy=H-FOOT-BAND, mid=W/2;
  const bgr=g.createLinearGradient(0,0,0,H-FOOT); bgr.addColorStop(0,bgc[0]); bgr.addColorStop(1,bgc[1]); g.fillStyle=bgr; g.fillRect(0,0,W,H);
  /* المزرعة في الأسفل، وأعلاها يذوب في الخلفية */
  const fm=await farmImg(Math.max(18,Math.min(o.palms?60:26,tot('palm')))), lay=document.createElement('canvas'); lay.width=W; lay.height=BAND+60; const lg=lay.getContext('2d');
  lg.drawImage(fm,0,BAND+60-540,W,540); lg.globalCompositeOperation='destination-in'; const fade=lg.createLinearGradient(0,0,0,170); fade.addColorStop(0,'rgba(0,0,0,0)'); fade.addColorStop(1,'#000'); lg.fillStyle=fade; lg.fillRect(0,0,W,BAND+60); g.drawImage(lay,0,fy-60);
  if(o.a){
    const cy=Math.round(fy*.27), Rd=96, md=g.createLinearGradient(mid-Rd,cy-Rd,mid+Rd,cy+Rd); md.addColorStop(0,'#F3D58C'); md.addColorStop(1,'#C9963F'); g.fillStyle=md; g.beginPath(); g.arc(mid,cy,Rd,0,7); g.fill();
    const ic=await svgImg(`<svg xmlns="http://www.w3.org/2000/svg" width="104" height="104" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${window.ICONS[o.i]||window.ICONS.palm}</svg>`); g.drawImage(ic,mid-52,cy-52,104,104);
    let z=124; for(;z>56;z-=4){ g.font=`700 ${z}px ${UI}`; L=wrapText(g,o.big,W-140); if(L.length<=(z>90?1:2)) break; }
    let y=cy+Rd+z+50; g.fillStyle='#fff'; L.forEach(t=>{ g.fillText(t,mid,y); y+=z*1.35; });
    if(o.sub){ g.font=`500 46px ${UI}`; g.globalAlpha=.9; wrapText(g,o.sub,W-160).forEach(t=>{ g.fillText(t,mid,y+4); y+=66; }); g.globalAlpha=1; }
  } else {
    if(o.k){ g.fillStyle='#1E7A4C'; let z=42; do{ g.font=`600 ${z}px ${UI}`; z-=2; }while(g.measureText(o.k).width>W-140&&z>26); g.fillText(o.k,mid,118); }
    const room=fy-top-below; let y=top+Math.max(0,(room-L.length*lh)/2)+lh*.68; g.fillStyle='#12382A'; g.font=`700 ${fs}px ${Q}`; L.forEach(t=>{ g.fillText(t,mid,y); y+=lh; });
    y+=-lh*.68+44; if(cnt){ g.fillStyle='#1E7A4C'; g.font=`600 36px ${UI}`; g.fillText(cnt,mid,y); y+=58; }
    if(src){ g.fillStyle='#5E6F64'; let z=28; do{ g.font=`500 ${z}px ${UI}`; z-=2; }while(g.measureText(src).width>W-120&&z>18); g.fillText(src,mid,y); }
  }
  g.fillStyle='#0F4A33'; g.fillRect(0,H-FOOT,W,FOOT);
  const S0=96, iy=H-FOOT+(FOOT-S0)/2; g.font=`700 50px ${UI}`; const tw=g.measureText('غِراس').width; g.font=`500 28px ${UI}`; const x0=mid+(Math.max(tw,g.measureText('ازرع جنتك بالذكر').width)+S0+24)/2;
  try{ const ic=await loadImg('img/app-icon.jpg'), x=x0-S0, r=22; g.save(); g.beginPath(); g.moveTo(x+r,iy); g.arcTo(x+S0,iy,x+S0,iy+S0,r); g.arcTo(x+S0,iy+S0,x,iy+S0,r); g.arcTo(x,iy+S0,x,iy,r); g.arcTo(x,iy,x+S0,iy,r); g.closePath(); g.clip(); g.drawImage(ic,x,iy,S0,S0); g.restore(); }catch(e){}
  g.textAlign='right'; g.fillStyle='#fff'; g.font=`700 50px ${UI}`; g.fillText('غِراس',x0-S0-24,iy+46); g.globalAlpha=.85; g.font=`500 28px ${UI}`; g.fillText('ازرع جنتك بالذكر',x0-S0-24,iy+90); g.globalAlpha=1;
  return c.toDataURL('image/jpeg',.92);
}
/* كل زر مشاركة يحمل رقم بطاقته، ومستمع واحد يفتحها */
const SHL=[], shReg=o=>SHL.push(o)-1;
const SHI='<svg class="shI" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
const shBtn=(o,cls)=>`<button class="${cls||'shB'}" data-sh="${shReg(o)}" aria-label="مشاركة كصورة">${SHI}</button>`;
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-sh]'); if(!b) return; e.preventDefault(); e.stopPropagation(); const o=SHL[+b.dataset.sh]; document.querySelectorAll('.banner').forEach(x=>x.remove()); if(o) openShare(o); },true);
function openShare(o){
  sheet(`<div class="shead"><h2>${o.a?'شارك إنجازك':'شارك الذكر'}</h2><span>«الدالّ على الخير كفاعله»</span></div><div id="shBox" class="shBox">جارٍ التجهيز…</div><button class="btn" id="shGo" disabled>مشاركة</button><button class="btn ghost" data-close>إغلاق</button>`, async h=>{
    const box=h.querySelector('#shBox'), go=h.querySelector('#shGo'); let url; try{ url=await shareImage(o); }catch(e){ console.log('share',e); if(box.isConnected) box.textContent='تعذّر تجهيز الصورة'; return; }
    if(!box.isConnected) return; box.innerHTML=`<img class="shareImg" src="${url}" alt="صورة للمشاركة">`; go.disabled=false;
    const file=new File([Uint8Array.from(atob(url.split(',')[1]),x=>x.charCodeAt(0))],'ghiras.jpg',{type:'image/jpeg'}), text='من تطبيق غِراس\n'+SHARE_URL;
    go.onclick=async()=>{ try{
      if(Cap.Filesystem&&Cap.Share){ const f=await Cap.Filesystem.writeFile({path:'ghiras-'+Date.now()%1000+'.jpg',data:url.split(',')[1],directory:'CACHE'}); await Cap.Share.share({title:'غِراس',text,files:[f.uri]}); return; }
      if(navigator.canShare&&navigator.canShare({files:[file]})) await navigator.share({files:[file],text}); else go.textContent='اضغط مطولًا على الصورة لحفظها';
    }catch(e){} };
  });
}
function shareFarm(){ const t=cnt('palm'); openShare({a:1,i:'palm',big:ar(tot('palm'))+' نخلة',sub:t?`في مزرعتي، منها ${ar(t)} اليوم`:'في مزرعتي بإذن الله',palms:tot('palm')||1}); }

/* ================= onboarding ================= */
let onbStep=0;
function showOnboarding(){ onbStep=0; hideAll(); $('#tabbar').classList.add('hidden'); $('#v-onb').classList.remove('hidden'); renderOnb(); }
function renderOnb(){
  const v=$('#v-onb'), dots=`<div class="dots">${[0,1,2].map(i=>`<i class="${i===onbStep?'on':''}"></i>`).join('')}</div>`;
  let body='';
  if(onbStep===0) body=`<div class="onbArt"><svg id="onbFarm"></svg></div><h2>مزرعتك في الجنة</h2><q>«مَن قال: سبحان الله العظيم وبحمده، غُرست له نخلة في الجنة»</q><p>كل تسبيحة تزرع نخلة في مزرعتك، وتراها تكبر يومًا بعد يوم.</p>`;
  if(onbStep===1) body=`<h2 style="margin-top:12px">أورادك كل يوم</h2><p>من القرآن والسنة، ومصادرها كلها في صفحة المصادر.</p><div class="featList">
    ${[['sun','#B7791F','#FBF0DC','أذكار الصباح والمساء','حسب مواقيت الصلاة في مدينتك'],['shield','#3949A3','#E7EAF7','درع اليوم','ورد الحماية ١٠٠ مرة وأذكار التحصين'],['list','#1E7A4C','#E3F0E7','بعد الصلاة','التسبيح ٣٣ ×٣ وتمام المائة'],['palm','#1E7A4C','#E3F0E7','غِراس الجنة','نخل، وكنوز، وحسنات تراها تكبر']].map(([i,t,bg,b,s])=>`<div class="feat"><div class="ico" style="--tint:${t};background:${bg}">${icon(i,t)}</div><div><b>${b}</b><small>${s}</small></div></div>`).join('')}</div>`;
  if(onbStep===2) body=`<h2 style="margin-top:12px">مدينتك</h2><p>نحدد بها وقت أذكار الصباح (من الفجر) والمساء (من العصر)${HAS_NOTIF?'، ومواعيد التذكير':''}.</p>
    <select class="select" id="oCity">${window.CITIES.map(c=>`<option value="${c[0]}" ${c[0]===S.prefs.city?'selected':''}>${c[1]}</option>`).join('')}</select>
    ${!HAS_NOTIF?'':`<div class="featList"><div class="feat"><div class="ico" style="--tint:#1E7A4C;background:#E3F0E7">${icon('bell','#1E7A4C')}</div><div><b>تذكيرات لطيفة</b><small>أذكار الصباح والمساء، ورد الحماية، ومزرعتك — تقدر تغيّرها من الإعدادات</small></div></div></div>`}`;
  v.innerHTML=`<div class="onb">${body}<div class="spacer"></div>${dots}<button class="btn" id="oNext">${onbStep<2?'التالي':'ابدأ'}</button>${onbStep<2?'<button class="btn ghost" id="oSkip">تخطَّ</button>':''}</div>`;
  if(onbStep===0){ const F=window.makeFarm($('#onbFarm'),360,300); F.set(Math.max(24,tot('palm')),false); }
  const city=$('#oCity'); if(city) city.onchange=e=>{ S.prefs.city=e.target.value; save(); };
  const finish=async()=>{ S.onboarded=true; S.askedNotif=true; save(); v.classList.add('hidden'); showTab('home'); if(await ensureNotifPerm()) scheduleAll(); };
  $('#oNext').onclick=()=>{ if(onbStep<2){ onbStep++; renderOnb(); } else finish(); };
  const sk=$('#oSkip'); if(sk) sk.onclick=finish;
}

/* ================= v1.3: shared helpers ================= */
function confirmSheet(title,sub,okLabel,onOk,danger){
  sheet(`<div class="shead"><h2>${title}</h2>${sub?`<span>${sub}</span>`:''}</div><button class="btn ${danger?'red':''}" id="cfOk">${okLabel}</button><button class="btn ghost" data-close>إلغاء</button>`,h=>{ h.querySelector('#cfOk').onclick=()=>{ closeSheet(); onOk(); }; });
}
function flash(txt){ const t=document.createElement('div'); t.className='flash'; t.textContent=txt; $('#app').appendChild(t); setTimeout(()=>t.remove(),2000); }
const effTheme=()=>document.documentElement.getAttribute('data-theme')||'light';
function toggleTheme(){ S.prefs.theme=effTheme()==='dark'?'light':'dark'; save(); applyTheme(); if(!stack.length) RENDER[tab](); }
const MOSQUE_URL='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('مسجد');
function mosqueRowHTML(){ return `<button class="row" id="mosqueRow"><div class="ico" style="--tint:#0F6E6E;background:#DDF0EF">${icon('mosque','#0F6E6E')}</div><div class="rtext"><b>أقرب مسجد</b><small>يفتح خرائط جوجل ويبحث حولك</small></div>${chev}</button>`; }
function bindExtra(root){ const m=root.querySelector('#mosqueRow'); if(m) m.onclick=()=>openExt(MOSQUE_URL); root.querySelectorAll('[data-dua]').forEach(b=>b.onclick=()=>openDua(b.dataset.dua)); const f=root.querySelector('[data-free]'); if(f) f.onclick=openFree; root.querySelectorAll('[data-kh]').forEach(b=>b.onclick=()=>S.kh?openQuran():khSetup()); }
const strip=s=>s.replace(/[ً-ٰٟۖ-ۭـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');

/* ================= v1.3: free tasbeeh ================= */
const DU=window.DUAS, DUBY=Object.fromEntries(DU.map(d=>[d.id,d]));
const fdu=()=> DUBY[(S.free&&S.free.id)]||DU[0];
const fkey=()=> 'free:'+fdu().id;
const fcnt=()=> S.c[fkey()]||0;
const ftarget=()=> S.free&&S.free.t!=null ? S.free.t : 33;
function freeRowHTML(){ const d=fdu(), n=fcnt(); return `<button class="row" data-free="1"><div class="ico" style="--tint:#7A4E9E;background:#EFE6F6">${icon('beads','#7A4E9E')}</div><div class="rtext"><b>المسبحة الحرّة</b><small>${d.title}${n?` · ${ar(n)} اليوم`:''}</small></div>${chev}</button>`; }
function openFree(){ push('free'); buildFree(); }
function buildFree(){
  const d=fdu(), v=$('#v-free'), t=ftarget();
  v.innerHTML=`${navHTML('المسبحة الحرّة','f',{k:d.title,text:d.g==='q'?'﴿'+d.text+'﴾':d.text,src:d.src})}
    <button class="dcard freePick" id="fPick"><p class="dtext ${d.text.length>160?'xlong':d.text.length>60?'long':''} ${d.g==='q'?'qtext':''}">${d.g==='q'?'﴿'+d.text+'﴾':d.text}</p><span class="fchange">${icon('list')}اختر ذكرًا آخر</span></button>
    <div class="seg" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:10px">${[[33,'٣٣'],[100,'١٠٠'],[0,'مفتوح']].map(([k,l])=>`<button data-ft="${k}" class="${t===k?'on':''}">${l}</button>`).join('')}</div>
    <div class="ringWrap" id="fRing"><svg viewBox="0 0 260 260" aria-hidden="true"><circle cx="130" cy="130" r="112" style="fill:var(--card)"/><circle cx="130" cy="130" r="112" fill="none" style="stroke:var(--sep)" stroke-width="12"/><circle id="fArc" cx="130" cy="130" r="112" fill="none" style="stroke:#7A4E9E;transition:stroke-dasharray .3s" stroke-width="12" stroke-linecap="round" transform="rotate(-90 130 130)" stroke-dasharray="0 704"/></svg><div class="ringIn" id="fIn"></div></div>
    <div class="controls"><button class="side" id="fUndo" aria-label="تراجع خطوة">${icon('undo')}</button><button class="tap" id="fTap">اذكر</button><button class="side" id="fReset" aria-label="تصفير العدّاد"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg></button></div>`;
  refreshFree();
  $('#fBack').onclick=()=>showTab(tab);
  $('#fInfo').onclick=()=>infoSheet({name:d.title,free:1,icon:'beads',tint:'#7A4E9E',bg:'#EFE6F6',hadith:(d.g==='q'?'﴿'+d.text+'﴾':d.text)+(d.note?'<br><span style="color:var(--muted);font-size:13px">'+d.note+'</span>':''),src:d.src,grade:d.grade,tip:'اختر الذكر الذي تحبه من المكتبة، وحدد العدد، وسيتذكر التطبيق اختيارك.'});
  $('#fPick').onclick=freePicker;
  v.querySelectorAll('[data-ft]').forEach(b=>b.onclick=()=>{ S.free=Object.assign({id:d.id},S.free,{t:+b.dataset.ft}); save(); buildFree(); });
  const tapF=()=>{ roll(); touchStreak(); const k=fkey(); S.c[k]=(S.c[k]||0)+1; S.tot[k]=(S.tot[k]||0)+1; save(); const n=S.c[k], T0=ftarget(); haptic(T0>0&&n===T0); refreshFree();
    const b=$('#fTap'); b.classList.add('press'); setTimeout(()=>b.classList.remove('press'),90);
    if(T0>0&&n===T0) toast($('#fRing'),'أتممت '+ar(T0),effTheme()!=='dark'); };
  $('#fTap').onclick=e=>{ e.stopPropagation(); tapF(); }; $('#fRing').onclick=tapF; activeTap=tapF;
  $('#fUndo').onclick=()=>{ const k=fkey(); if(S.c[k]>0){ S.c[k]--; S.tot[k]=Math.max(0,(S.tot[k]||0)-1); save(); refreshFree(); } };
  $('#fReset').onclick=()=>{ if(!fcnt()) return; confirmSheet('تصفير العدّاد؟','سيعود عدّاد «'+d.title+'» إلى الصفر','تصفير',()=>{ S.c[fkey()]=0; save(); refreshFree(); }); };
}
function refreshFree(){
  const n=fcnt(), t=ftarget(), r=t>0?(n%t===0&&n>0?1:(n%t)/t):0;
  $('#fArc').setAttribute('stroke-dasharray',`${(r*703.7).toFixed(1)} 704`);
  $('#fIn').innerHTML=`<span class="ph1 fttl">${fdu().title}</span><b>${ar(n)}</b><small>${t>0?(n>=t?`${ar(Math.floor(n/t))} × ${ar(t)}`:`من ${ar(t)}`):'عدّ مفتوح'}</small>`;
}
function freePicker(){
  const rowsFor=q=>{ const s=strip(q.trim()); const L=DU.filter(d=>!s||strip(d.title+' '+d.text+' '+d.src).includes(s));
    const grp=(g,l)=>{ const x=L.filter(d=>d.g===g); return x.length?`<div class="lbl">${l}</div><div class="listGroup">${x.map(d=>`<button class="lrow row pickRow ${d.id===fdu().id?'sel':''}" data-pick="${d.id}"><div><b>${d.title}</b><small>${d.text.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').slice(0,70)}${d.text.length>90?'…':''}</small></div>${d.id===fdu().id?`<span class="tick">${icon('check')}</span>`:''}</button>`).join('')}</div>`:''; };
    return (grp('q','من القرآن الكريم')+grp('s','من السنة'))||'<p class="disc" style="text-align:center">لا توجد نتائج</p>'; };
  sheet(`<div class="shead"><h2>اختر ذكرًا</h2><span>${ar(DU.length)} ذكرًا ودعاءً</span></div><input class="select" id="pq" type="search" placeholder="ابحث…" autocomplete="off"><div id="pl">${rowsFor('')}</div><button class="btn ghost" data-close>إلغاء</button>`,h=>{
    const bindRows=()=>h.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{ S.free=Object.assign({t:ftarget()},S.free,{id:b.dataset.pick}); save(); closeSheet(); buildFree(); });
    h.querySelector('#pq').oninput=e=>{ h.querySelector('#pl').innerHTML=rowsFor(e.target.value); bindRows(); }; bindRows();
  });
}

/* ================= v1.3: Quran khatmah ================= */
const QM=window.QMETA, QP=604;
let QTXT=null;
async function loadQuran(){ if(QTXT) return QTXT; const r=await fetch('data/quran-uthmani.txt'); const t=await r.text(); const A=[]; for(const l of t.split('\n')){ const a=l.split('|'); if(a.length===3&&/^\d+$/.test(a[0])) A.push(a[2]); } QTXT=A; return A; }
const gidx=(s,a)=>QM.sura[s-1][0]+a-1;
const pageStart=p=>gidx(...QM.page[p-1]);
const juzStartPage=j=>{ if(j>30) return QP+1; const g=gidx(...QM.juz[j-1]); let p=1; while(p<QP&&pageStart(p+1)<=g) p++; return p; };
let JSP=null; const juzPages=()=>JSP||(JSP=[...Array(31)].map((_,i)=>juzStartPage(i+1)));
const juzOf=p=>{ const J=juzPages(); let j=1; while(j<30&&J[j]<=p) j++; return j; };
const suraOf=g=>{ let s=1; while(s<114&&QM.sura[s][0]<=g) s++; return s; };
const juzDone=n=>{ const J=juzPages(); let c=0; for(let j=1;j<=30;j++) if(n>=J[j]-1) c=j; return c; };
const daysBetween=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
function khToday(){ const k=S.kh; if(!k) return null; const td=dayKey(); if(k.log[td]==null){ k.log[td]=k.page; save(); }
  const from=k.log[td], el=daysBetween(k.start,td), rem=Math.max(1,k.days-el), need=Math.max(1,Math.ceil((QP-from)/rem));
  const to=Math.min(QP,from+need), read=Math.max(0,k.page-from);
  return {from:from+1,to,need:to-from,read:Math.min(read,to-from),done:k.page>=to,day:Math.min(el+1,k.days),late:el>=k.days}; }
function khCardHTML(){
  if(!S.kh) return `<button class="row" data-kh="1"><div class="ico" style="--tint:#1E7A4C;background:#E3F0E7">${icon('quran','#1E7A4C')}</div><div class="rtext"><b>ختمة القرآن</b><small>اختر مدة، ونقسّم لك المصحف وِردًا يوميًا</small></div>${chev}</button>`;
  const d=khToday(), p=Math.round(S.kh.page/QP*100);
  return `<button class="row" data-kh="1"><div class="ico" style="--tint:#1E7A4C;background:#E3F0E7">${icon('quran','#1E7A4C')}</div><div class="rtext"><div style="display:flex;justify-content:space-between"><b>وِرد الختمة</b><span class="rval">${d.done?'تمّ وِرد اليوم':`${ar(d.read)} / ${ar(d.need)} صفحة`}</span></div><small>${S.kh.page>=QP?'أتممت الختمة':`صفحات ${ar(d.from)}–${ar(d.to)} · الجزء ${ar(juzOf(Math.min(QP,S.kh.page+1)))} · ${ar(p)}٪ من الختمة`}</small><div class="bar"><i style="width:${Math.min(100,d.read/d.need*100)}%;background:${d.done?'var(--accent)':'#1E7A4C'}"></i></div></div>${d.done?doneMark:chev}</button>`;
}
function gardenHTML(n){ const c=juzDone(n); return `<div class="kgarden" aria-label="بستان الختمة: ${ar(c)} من ٣٠">${[...Array(30)].map((_,i)=>`<i class="${i<c?'on':''}" title="الجزء ${ar(i+1)}">${icon('palm',i<c?'#1E7A4C':'currentColor')}</i>`).join('')}</div>`; }
const KH_DAYS=[[7,'أسبوع'],[10,'١٠ أيام'],[15,'١٥ يوم'],[30,'شهر'],[60,'شهرين']];
const KH_TIMES=['off','05:30','06:30','07:30','13:00','16:00','18:00','20:00','21:00','22:00'];
function khSetup(){
  const k=S.kh; let days=k?k.days:30, at=k?k.at:'20:00';
  const per=()=>`كل يوم حوالي <b>${ar(Math.ceil(QP/days))}</b> صفحة${Math.ceil(QP/days)>=20?` (${ar(Math.round(QP/days/20*10)/10)} جزء)`:''}`;
  sheet(`<div class="shead"><div class="bigIco ico" style="--tint:#1E7A4C;background:#E3F0E7;width:64px;height:64px;border-radius:32px">${icon('quran','#1E7A4C')}</div><h2>${k?'خطة الختمة':'ابدأ ختمة'}</h2><span>٦٠٤ صفحة بمصحف المدينة</span></div>
    <div class="lbl">أختم في</div>
    <div class="seg wide" style="grid-template-columns:repeat(5,minmax(0,1fr))">${KH_DAYS.map(([d,l])=>`<button data-kd="${d}" class="${d===days?'on':''}">${l}</button>`).join('')}</div>
    <p class="disc" id="kPer" style="margin:2px 6px 0">${per()}</p>
    <div class="lbl">تذكير يومي بالورد</div>
    <select class="select" id="kAt">${KH_TIMES.map(t=>`<option value="${t}" ${t===at?'selected':''}>${t==='off'?'بدون تذكير':fmtT(t)}</option>`).join('')}</select>
    ${k?`<div class="hint">${icon('info')}<span>تغيير المدة يعيد تقسيم الصفحات الباقية على الأيام الجديدة من اليوم، وتقدّمك محفوظ.</span></div>`:''}
    <button class="btn" id="kGo">${k?'حفظ':'ابدأ الختمة'}</button>
    ${k?'<button class="btn ghost" id="kNew">ختمة جديدة من البداية</button><button class="btn danger" id="kDel">إيقاف الختمة</button>':''}
    <button class="btn ghost" data-close>إلغاء</button>`,h=>{
      h.querySelectorAll('[data-kd]').forEach(b=>b.onclick=()=>{ days=+b.dataset.kd; h.querySelectorAll('[data-kd]').forEach(x=>x.classList.toggle('on',x===b)); h.querySelector('#kPer').innerHTML=per(); });
      h.querySelector('#kAt').onchange=e=>{ at=e.target.value; };
      h.querySelector('#kGo').onclick=async()=>{ const td=dayKey();
        if(k){ k.days=days; k.at=at; k.start=td; k.log={}; k.log[td]=k.page; }
        else S.kh={start:td,days,at,page:0,pos:1,log:{[td]:0},rounds:(S.khRounds||0)};
        save(); closeSheet(); if(at!=='off') await ensureNotifPerm(); scheduleAll(); if(!k) openQuran(); else if(!stack.length) RENDER[tab](); };
      const nw=h.querySelector('#kNew'); if(nw) nw.onclick=()=>confirmSheet('بدء ختمة جديدة؟','سيعود التقدّم إلى أول المصحف، ويبدأ بستان الختمة من جديد','ابدأ من جديد',()=>{ const td=dayKey(); S.kh={start:td,days,at,page:0,pos:1,log:{[td]:0}}; save(); scheduleAll(); openQuran(); });
      const dl=h.querySelector('#kDel'); if(dl) dl.onclick=()=>confirmSheet('إيقاف الختمة؟','سيُحذف وِرد الختمة وتذكيره','إيقاف',()=>{ S.kh=null; save(); scheduleAll(); showTab(tab); },true);
  });
}
function openQuran(p){ const k=S.kh; let pg=p||(k?Math.min(QP,Math.max(1,k.page+1)):1); if(k&&k.page>=QP&&!p) pg=1; push('quran'); renderPage(pg); }
const ARD=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
async function renderPage(pg){
  const v=$('#v-quran'); if(S.kh){ S.kh.pos=pg; save(); }
  if(!QTXT) v.innerHTML=`${navHTML('المصحف','q')}<div class="qload">جارٍ فتح المصحف…</div>`;
  let A; try{ A=await loadQuran(); }catch(e){ v.innerHTML=`${navHTML('المصحف','q')}<div class="qload">تعذّر فتح المصحف</div>`; $('#qBack').onclick=()=>showTab(tab); return; }
  const g0=pageStart(pg), g1=pg<QP?pageStart(pg+1):A.length, BASM=A[0];
  let html='';
  for(let g=g0; g<g1; g++){ const s=suraOf(g), a=g-QM.sura[s-1][0]+1; let t=A[g];
    if(a===1){ html+=`<div class="qsura"><span>سورة ${QM.sura[s-1][2]}</span></div>`; if(s!==1&&s!==9&&t.startsWith(BASM)){ html+=`<div class="qbasm">${BASM}</div>`; t=t.slice(BASM.length).trim(); } }
    html+=`<span class="qa">${t}</span> <span class="qn">﴿${ARD(a)}﴾</span> `; }
  const k=S.kh, d=k?khToday():null, j=juzOf(pg);
  v.innerHTML=`${navHTML('سورة '+QM.sura[suraOf(g0)-1][2],'q')}
    <div class="qhead"><span>الجزء ${ar(j)}</span><span>${d?(d.done?'تمّ وِرد اليوم':`وِرد اليوم: ${ar(d.read)} / ${ar(d.need)}`):''}</span><span>صفحة ${ar(pg)}</span></div>
    <div class="qpage" id="qPage"><div class="qtext">${html}</div></div>
    <div class="qnav"><button class="side" id="qPrev" ${pg<=1?'disabled':''} aria-label="الصفحة السابقة">${icon('chevronR')}</button><button class="btn qmain" id="qDone">${pg>=QP?'أتممت الختمة':'قرأتها — التالية'}</button><button class="side flip" id="qNext" ${pg>=QP?'disabled':''} aria-label="الصفحة التالية">${icon('chevronR')}</button></div>`;
  $('#qBack').onclick=()=>showTab(tab); $('#qInfo').onclick=khInfo;
  const go=n=>{ if(n>=1&&n<=QP){ renderPage(n); $('#qPage').scrollTop=0; } };
  const markRead=()=>{ if(!S.kh) return; const k=S.kh, before=k.page; if(pg>k.page){ roll(); touchStreak(); khToday(); k.page=pg; save();
      const jb=juzDone(before), ja=juzDone(k.page);
      if(ja>jb) showBanner({i:'palm',t:ja>=30?'أتممت الختمة':'أتممت الجزء '+ar(ja),d:'غرست شجرة في بستان ختمتك — '+ar(ja)+' من ٣٠',x:1});
      const d=khToday(); if(d.done && before<d.to && k.page>=d.to && ja===jb) flash('تمّ وِرد اليوم — بارك الله فيك');
      if(k.page>=QP) setTimeout(khComplete,600); } };
  $('#qDone').onclick=()=>{ markRead(); if(pg<QP) go(pg+1); };
  $('#qNext').onclick=()=>{ markRead(); go(pg+1); };
  $('#qPrev').onclick=()=>go(pg-1);
  let sx=null,sy=0; const el=$('#qPage');
  el.addEventListener('touchstart',e=>{ sx=e.touches[0].clientX; sy=e.touches[0].clientY; },{passive:true});
  el.addEventListener('touchend',e=>{ if(sx==null) return; const dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy; sx=null; if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5){ if(dx>0){ markRead(); go(pg+1); } else go(pg-1); } },{passive:true});
  activeTap=null;
}
function khInfo(){
  const k=S.kh;
  sheet(`<div class="shead"><h2>${k?'ختمتك':'المصحف'}</h2>${k?`<span>${ar(k.page)} / ${ar(QP)} صفحة · اليوم ${ar(khToday().day)} من ${ar(k.days)}</span>`:''}</div>
    ${k?`<div class="lbl">بستان الختمة — شجرة لكل جزء</div>${gardenHTML(k.page)}`:''}
    <div class="lbl">انتقل إلى سورة</div>
    <select class="select" id="kSura"><option value="">اختر سورة</option>${QM.sura.map((s,i)=>`<option value="${i+1}">${ar(i+1)}. ${s[2]}</option>`).join('')}</select>
    <div class="lbl">انتقل إلى جزء</div>
    <select class="select" id="kJuz"><option value="">اختر جزءًا</option>${[...Array(30)].map((_,i)=>`<option value="${i+1}">الجزء ${ar(i+1)}</option>`).join('')}</select>
    ${k&&juzDone(k.page)?`<button class="btn soft" data-sh="${shReg({a:1,i:'quran',big:'أتممتُ '+(juzDone(k.page)===1?'جزءًا':juzDone(k.page)===2?'جزأين':ar(juzDone(k.page))+(juzDone(k.page)<11?' أجزاء':' جزءًا')),sub:'من ختمة القرآن الكريم'})}">${SHI}شارك تقدّمك</button>`:''}
    ${k?'<button class="btn ghost" id="kPlan">خطة الختمة والتذكير</button>':'<button class="btn ghost" id="kPlan">ابدأ ختمة</button>'}
    <button class="btn" data-close>تم</button>`,h=>{
      h.querySelector('#kSura').onchange=e=>{ const s=+e.target.value; if(!s) return; const g=QM.sura[s-1][0]; let p=1; while(p<QP&&pageStart(p+1)<=g) p++; closeSheet(); renderPage(p); };
      h.querySelector('#kJuz').onchange=e=>{ const j=+e.target.value; if(!j) return; closeSheet(); renderPage(juzPages()[j-1]); };
      h.querySelector('#kPlan').onclick=khSetup;
  });
}
function khComplete(){
  S.khRounds=(S.khRounds||0)+1; save();
  sheet(`<div class="shead"><div class="bigIco ico" style="--tint:#1E7A4C;background:#E3F0E7;width:64px;height:64px;border-radius:32px">${icon('quran','#1E7A4C')}</div><h2>ختمت القرآن</h2><span>تقبّل الله منك · الختمة رقم ${ar(S.khRounds)}</span></div>
    ${gardenHTML(QP)}
    <div class="ev" style="margin:0"><p>«مَن قرأ حرفًا من كتاب الله فله به حسنة، والحسنة بعشر أمثالها»</p></div>
    
    <button class="btn soft" data-sh="${shReg({a:1,i:'quran',big:'ختمتُ القرآن الكريم',sub:'الختمة رقم '+ar(S.khRounds)})}">${SHI}شارك ختمتك</button><button class="btn" id="kAgain">ابدأ ختمة جديدة</button><button class="btn ghost" data-close>لاحقًا</button>`,h=>{ h.querySelector('#kAgain').onclick=()=>{ const o=S.kh; closeSheet(); const td=dayKey(); S.kh={start:td,days:o.days,at:o.at,page:0,pos:1,log:{[td]:0}}; save(); scheduleAll(); openQuran(1); }; });
}

/* ================= v1.3: Android back button ================= */
let lastBack=0;
if(Cap.App){ try{ Cap.App.addListener('backButton',()=>{
  if($('#sheetHost').innerHTML){ closeSheet(); return; }
  if(!$('#v-onb').classList.contains('hidden')){ if(onbStep>0){ onbStep--; renderOnb(); return; } }
  else if(back()) return;
  const now=Date.now(); if(now-lastBack<2000){ try{ Cap.App.exitApp(); }catch(e){} return; }
  lastBack=now; flash('اضغط مرة أخرى للخروج');
}); }catch(e){} }

/* ================= boot ================= */
document.addEventListener('visibilitychange',()=>{ if(document.hidden) pushNative(); else { const was=S.day; roll(); const p=period(); if((was!==S.day||p!==curPeriod) && !stack.length){ curPeriod=p; RENDER[tab](); } scheduleAll(); } });
if(S.onboarded) showTab('home'); else showOnboarding();
setupVolume();
if(GN)(async()=>{
  try{ if(!hadState){ const r=await GN.restore(); const o=r&&r.state?JSON.parse(r.state):null; if(o&&o.tot&&o.onboarded){ o.askedNotif=false; localStorage.setItem(KEY,JSON.stringify(o)); location.reload(); return; } } }catch(e){}
  gnReady=true; pushNative();
  const go=o=>{ if(o&&S.onboarded){ closeSheet(); route(o); } };
  try{ GN.addListener('open',e=>go(e&&e.open)); const l=await GN.launch(); go(l&&l.open); }catch(e){}
})();
(async()=>{ if(S.onboarded && !S.askedNotif && LN){ S.askedNotif=true; save(); await ensureNotifPerm(); } scheduleAll(); })();
window.GHIRAS={openSura,fridayKey,openDua,openSeason,goSource,duaSeason,hparts,openFree,openQuran,khSetup,fastsFor,seasonStartFor,showTab,openWird,openTasbeeh,openAdhkar,openSettings,shareFarm,showOnboarding,S:()=>S,applyTheme};
})();
