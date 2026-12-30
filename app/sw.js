/* غِراس: كل الملفات محفوظة على الجهاز، والتحديث يُحمَّل كاملًا ثم يظهر في الفتح التالي */
const V='553e3b95a7', FILES=["./", "css/app.css", "data/quran-meta.js", "data/quran-uthmani.txt", "fonts/Amiri-Bold.woff2", "fonts/AmiriQuran-Regular.woff2", "fonts/IBMPlexSansArabic-Bold.woff2", "fonts/IBMPlexSansArabic-Medium.woff2", "fonts/IBMPlexSansArabic-Regular.woff2", "fonts/IBMPlexSansArabic-SemiBold.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "img/app-icon.jpg", "js/app.js", "js/count.js", "js/data.js", "js/hisn.js", "js/prayer.js", "js/push.js", "js/scenes.js", "js/web.js", "manifest.webmanifest", "sounds/ghiras_drop.wav"];
self.addEventListener('install',e=>{ e.waitUntil(caches.open('ghiras-'+V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ghiras-')&&x!=='ghiras-'+V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin) return;
  e.respondWith(caches.open('ghiras-'+V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request))); });
/* التذكيرات: الرسالة تصل فارغة، والنص من قائمة محفوظة على الجهاز */
const BOX='notif-store';
self.addEventListener('push',e=>{ e.waitUntil((async()=>{
  const c=await caches.open(BOX), r=await c.match('./__list'); let l=[]; try{ l=r?await r.json():[]; }catch(x){}
  const now=Math.floor((Date.now()+45e3)/6e4), past=l.filter(x=>x.t<=now&&x.t>now-180); let show=past.filter(x=>x.t>now-3); if(!show.length) show=past.slice(-1);
  if(show.length){ const gone=new Set(show.map(x=>x.id+'|'+x.t)); await c.put('./__list',new Response(JSON.stringify(l.filter(x=>!gone.has(x.id+'|'+x.t))))); }
  else show=[{title:'غِراس',body:'سبحان الله العظيم وبحمده، تُغرس لك بها نخلة في الجنة',open:'palm',id:'x'}];
  await Promise.all(show.map(x=>self.registration.showNotification(x.title,{body:x.body,icon:'icons/icon-192.png',badge:'icons/icon-192.png',lang:'ar',dir:'rtl',tag:'g'+x.id,data:{open:x.open}})));
})()); });
self.addEventListener('notificationclick',e=>{ e.notification.close(); e.waitUntil((async()=>{
  const c=await caches.open(BOX); await c.put('./__open',new Response(JSON.stringify({open:e.notification.data&&e.notification.data.open,at:Date.now()})));
  const w=(await clients.matchAll({type:'window',includeUncontrolled:true})).find(x=>x.url.startsWith(self.registration.scope));
  if(w){ await w.focus(); w.postMessage('open'); } else await clients.openWindow('./');
})()); });
