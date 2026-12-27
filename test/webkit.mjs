// اختبار النسخة المنشورة على محرك Safari
import { webkit, devices } from 'playwright';
import fs from 'fs';
const U=process.env.URL_APP, O='out'; fs.mkdirSync(O,{recursive:true}); const log=[]; const L=(k,v)=>{ log.push(k+': '+JSON.stringify(v)); console.log(k,v); };
const b=await webkit.launch(); const errs=[];
for(const [name,d] of [['iphone15',devices['iPhone 15']],['iphoneSE',devices['iPhone SE']]]){
  const c=await b.newContext({...d,locale:'ar-EG',timezoneId:'Africa/Cairo'}); const p=await c.newPage(); p.on('pageerror',e=>errs.push(name+' '+e));
  await p.goto(U); await p.waitForTimeout(1500); await p.screenshot({path:`${O}/${name}-guide.png`});
  await p.tap('#iGo'); for(let i=0;i<3;i++){ await p.tap('#oNext'); await p.waitForTimeout(500); }
  await p.waitForTimeout(900); await p.screenshot({path:`${O}/${name}-home.png`});
  await p.evaluate(()=>GHIRAS.openWird('palm')); await p.waitForTimeout(800); for(let i=0;i<10;i++){ await p.tap('#cTap'); await p.waitForTimeout(90); }
  await p.waitForTimeout(1200); await p.screenshot({path:`${O}/${name}-palm.png`}); L(name+' palms',await p.evaluate(()=>GHIRAS.S().tot.palm));
  await p.evaluate(()=>{ GHIRAS.showTab('home'); GHIRAS.openSettings(); }); await p.waitForTimeout(600); L(name+' reminders area',await p.evaluate(()=>[...document.querySelectorAll('.sheet .lbl')].some(e=>e.textContent==='التذكيرات'))); await p.screenshot({path:`${O}/${name}-settings.png`});
  await p.reload(); await p.waitForTimeout(1500); L(name+' kept after reload',await p.evaluate(()=>GHIRAS.S().tot.palm)); await p.tap('#iGo');
  for(const [n,f] of [['mulk',()=>GHIRAS.openSura('mulk')],['adhkar',()=>GHIRAS.openAdhkar('pm')]]){ await p.evaluate(f); await p.waitForTimeout(1200); await p.screenshot({path:`${O}/${name}-${n}.png`}); }
  L(name+' sw',await p.evaluate(async()=>{ const r=await navigator.serviceWorker?.getRegistration(); return r?(r.active?.state||'pending'):null; })); L(name+' caches',await p.evaluate(async()=>{ const k=await caches.keys(); return [k,(await (await caches.open(k[0])).keys()).length]; }).catch(e=>String(e)));
  await c.close();
}
L('errors',errs); fs.writeFileSync(`${O}/log.txt`,log.join('\n')); await b.close();
