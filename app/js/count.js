/* غِراس: إجمالي الأذكار في نسخة الويب. أرقام مجمّعة فقط: لا اسم ولا رقم جهاز ولا نصوص */
(function(){
  var API='https://ghiras-count.erakis-store.workers.dev', KEY='ghiras-cnt', ua=navigator.userAgent, ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  var app=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
  var kind=ios?(app?'ios':'iosweb'):'other', IDS='hisn bism sayyid palm alf kalimatan four istighfar sea salat kanz hamd dhunnun adh tas'.split(' ');
  if(!API||!window.GHIRAS||!(/github\.io$/.test(location.hostname)||window.__cntTest)) return;
  var load=function(){ try{ return JSON.parse(localStorage.getItem(KEY))||{}; }catch(e){ return {}; } }, keep=function(x){ try{ localStorage.setItem(KEY,JSON.stringify(x)); return true; }catch(e){ return false; } };
  var now=function(){ var s=GHIRAS.S(), o={}; [s.tot||{},s.w||{}].forEach(function(m){ Object.keys(m).forEach(function(k){ var i=IDS.indexOf(k)>=0?k:'free'; o[i]=(o[i]||0)+(m[k]||0); }); }); return o; };
  var busy=false, send=async function(){
    if(busy||!GHIRAS.S().onboarded) return; busy=true;
    try{ var x=load(), d=new Date().toDateString();
      if(!x.q){ var c=now(), b=x.b||{}, q={d:{}}, any=false;
        Object.keys(c).forEach(function(k){ var n=c[k]-(b[k]||0); if(n>0){ q.d[k]=n; any=true; } });
        if(x.o!==d) q.o=1; if(any&&x.z!==d) q.z=1; if(!x.n) q.n=1;
        if(any||q.o||q.n){ q.id=Array.from(crypto.getRandomValues(new Uint8Array(8)),function(v){ return ('0'+v.toString(16)).slice(-2); }).join(''); q.k=kind;
          x.q=q; x.o=d; if(any) x.z=d; x.n=1; }
        x.b=c; if(!keep(x)) return; }
      if(x.q){ var r=await fetch(API+'/c',{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},body:JSON.stringify(x.q)});
        if(r.ok||r.status===400){ var y=load(); if(y.q&&y.q.id===x.q.id){ delete y.q; keep(y); } } }
    }catch(e){} finally{ busy=false; } };
  setTimeout(send,2500); setInterval(function(){ if(!document.hidden) send(); },120000);
  document.addEventListener('visibilitychange',send); window.__cnt=send;
})();
