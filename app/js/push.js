/* غِراس: التذكيرات في نسخة الويب، بنفس واجهة إضافة الإشعارات في تطبيق أندرويد */
(function(){
  var API='https://ghiras-push.erakis-store.workers.dev', ua=navigator.userAgent, ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  var standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
  var can=API&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&(!ios||standalone);
  var BOX='notif-store', LS='ghiras-push', cb=null, err='';
  var put=async function(k,v){ var c=await caches.open(BOX); await c.put('./__'+k,new Response(JSON.stringify(v))); };
  var get=async function(k){ var c=await caches.open(BOX), r=await c.match('./__'+k); return r?r.json():null; };
  var post=async function(p,b){ var r=await fetch(API+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}); if(!r.ok) throw new Error(p+' '+r.status); return r.json(); };
  var bytes=function(s){ s=atob(s.replace(/-/g,'+').replace(/_/g,'/')); return Uint8Array.from(s,function(c){ return c.charCodeAt(0); }); };
  var sub=async function(){ var reg=await navigator.serviceWorker.ready, s=await reg.pushManager.getSubscription(); if(s) return s;
    var k=(await (await fetch(API+'/key')).json()).key; return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(k)}); };
  var LN={
    getPending:async function(){ return {notifications:[]}; }, cancel:async function(){},
    checkPermissions:async function(){ return {display:Notification.permission==='default'?'prompt':Notification.permission}; },
    requestPermissions:async function(){ return {display:await Notification.requestPermission()}; },
    checkExactNotificationSetting:async function(){ return {exact_alarm:'granted'}; },
    addListener:function(n,f){ cb=f; setTimeout(opened,0); },
    /* النصوص تبقى على الجهاز، ولا يصل إلى السيرفر إلا المواعيد */
    schedule:async function(o){
      var list=o.notifications.map(function(n){ return {t:Math.floor(n.schedule.at.getTime()/6e4),title:n.title,body:n.body,open:n.extra&&n.extra.open,id:n.id}; }).sort(function(a,b){ return a.t-b.t; }).slice(0,400);
      await put('list',list);
      var times=Array.from(new Set(list.map(function(x){ return x.t; }))), old={}; try{ old=JSON.parse(localStorage.getItem(LS)||'{}'); }catch(e){}
      var s; try{ s=await sub(); var now=Math.floor(Date.now()/6e4), same=old.e===s.endpoint&&Date.now()-old.at<12*36e5&&JSON.stringify((old.t||[]).filter(function(x){ return x>now; }))===JSON.stringify(times.filter(function(x){ return x>now; }));
        if(!same){ await post('/sync',{endpoint:s.endpoint,times:times}); try{ localStorage.setItem(LS,JSON.stringify({e:s.endpoint,t:times,at:Date.now()})); }catch(e){} } err=''; }
      catch(e){ err=String(e&&e.message||e); console.log('push',e); }
    }
  };
  var opened=async function(){ try{ var o=await get('open'); if(!o) return; var c=await caches.open(BOX); await c.delete('./__open'); if(cb&&Date.now()-o.at<6e4) cb({notification:{extra:{open:o.open}}}); }catch(e){} };
  if(can){ window.Capacitor={Plugins:{LocalNotifications:LN}};
    document.addEventListener('visibilitychange',function(){ if(!document.hidden) setTimeout(opened,150); });
    navigator.serviceWorker.addEventListener('message',function(e){ if(e.data==='open') opened(); }); }
  var note=function(t){ return '<div class="lbl">التذكيرات</div><div class="listGroup"><div class="lrow"><div><small style="font-size:14px;line-height:1.7">'+t+'</small></div></div></div>'; };
  window.GH_PUSH={
    html:function(on){
      if(!can) return note(ios?'تعمل التذكيرات بعد إضافة غِراس إلى الشاشة الرئيسية وفتحه من أيقونته، على iOS 16.4 أو أحدث.':'لا يدعم هذا المتصفح التذكيرات.');
      if(Notification.permission==='denied') return note('التذكيرات موقوفة من إعدادات الجهاز. افتح الإعدادات، ثم الإشعارات، ثم غِراس، واسمح بها.');
      if(Notification.permission!=='granted') return '<div class="lbl">التذكيرات</div><button class="btn" id="pOn" style="width:100%">تشغيل التذكيرات</button>';
      return on+'<button class="btn ghost" id="pTest" style="width:100%">إرسال تذكير تجريبي</button>';
    },
    bind:function(h,redo,flash,apply){
      var a=h.querySelector('#pOn'); if(a) a.onclick=async function(){ var p=await Notification.requestPermission(); a.disabled=true; a.textContent='جارٍ التشغيل…'; if(p==='granted') await apply(); redo(); if(p==='granted'&&err) flash('لم يكتمل تشغيل التذكيرات. تأكد من الإنترنت وافتح التطبيق مرة أخرى.'); };
      var t=h.querySelector('#pTest'); if(t) t.onclick=async function(){ t.disabled=true; t.textContent='جارٍ الإرسال…';
        try{ await apply(); if(err) throw new Error(err); var l=await get('list')||[]; l.push({t:Math.floor(Date.now()/6e4),title:'غِراس',body:'التذكيرات تعمل على هذا الجهاز',open:'palm',id:'test'}); await put('list',l.sort(function(x,y){ return x.t-y.t; }));
          var s=await sub(), r=await post('/test',{endpoint:s.endpoint}); if(r.status>299) throw new Error('push '+r.status); t.textContent='أُرسل. يصلك خلال ثوانٍ'; }
        catch(e){ console.log('test',e); t.textContent=/429/.test(e.message)?'انتظر قليلًا ثم أعد المحاولة':'لم يُرسل ('+String(e.message||e).slice(0,40)+')'; }
        setTimeout(function(){ t.disabled=false; t.textContent='إرسال تذكير تجريبي'; },15000); };
    }
  };
})();
