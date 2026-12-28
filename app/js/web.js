/* غِراس على الآيفون: شرح التثبيت + العمل دون إنترنت */
(function(){
  var ua=navigator.userAgent, ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1), android=/Android/.test(ua);
  var standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
  var inApp=/FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|Snapchat|WhatsApp/i.test(ua);
  if('serviceWorker' in navigator){
    /* تحديث تلقائي: الآيفون يكمل التطبيق من الخلفية دون إعادة تحميل، فنفحص الجديد مع كل رجوع ونعيد التحميل في لحظة لا تقطع المستخدم */
    var reg=null, had=!!navigator.serviceWorker.controller, stale=false, touched=false, seen=Date.now(), last=Date.now();
    addEventListener('load',function(){ navigator.serviceWorker.register('sw.js').then(function(r){ reg=r; }).catch(function(){}); });
    addEventListener('pointerdown',function(){ touched=true; },true);
    navigator.serviceWorker.addEventListener('controllerchange',function(){ if(!had){ had=true; return; } if(!touched&&Date.now()-seen<15000) location.reload(); else stale=true; });
    document.addEventListener('visibilitychange',function(){ if(document.hidden) return; if(stale){ location.reload(); return; } touched=false; seen=Date.now(); if(reg&&Date.now()-last>60000){ last=Date.now(); reg.update().catch(function(){}); } });
  }
  if(standalone){ try{ navigator.storage&&navigator.storage.persist&&navigator.storage.persist(); }catch(e){} return; }
  if(!ios&&!android) return;
  var P='https://play.google.com/store/apps/details?id=com.erakis.ghiras';
  var share='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M8 7l4-4 4 4M7 10.5H5.5v10h13v-10H17"/></svg>', plus='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>', dots='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/></svg>';
  var st=function(n,ic,t,d){ return '<li><i>'+n+'</i><div><b>'+t+'</b><span>'+d+'</span></div>'+(ic?'<em>'+ic+'</em>':'')+'</li>'; };
  var o=document.createElement('div'); o.id='ins'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','تثبيت غِراس');
  var head='<div class="ih"><img src="icons/icon-192.png" alt=""><div><h1>غِراس</h1><p>ازرع جنتك بالذكر</p></div></div>';
  if(android) o.innerHTML='<div class="ib">'+head+'<p class="il">غِراس متاح لهاتفك على جوجل بلاي، مع التذكيرات والودجت.</p><a class="ibtn" href="'+P+'">تحميل من جوجل بلاي</a><button class="igh" id="iGo">المتابعة من المتصفح</button></div>';
  else o.innerHTML='<div class="ib">'+head+'<p class="il">ثبّته على الآيفون في أربع خطوات، ليعمل كأي تطبيق ودون إنترنت.</p>'+
    (inApp?'<div class="iw"><b>افتح الرابط في Safari أولًا</b><span>انسخه من هنا، ثم الصقه في Safari.</span><button class="ibtn" id="iCp">نسخ الرابط</button></div>':'')+
    '<ol>'+st('١',share,'اضغط زر المشاركة','إن لم يظهر، فاضغط النقاط الثلاث ثم «مشاركة»')+st('٢',plus,'إضافة إلى الشاشة الرئيسية','مرّر القائمة إلى الأسفل. بالإنجليزية: <bdi>Add to Home Screen</bdi>')+st('٣','','اضغط «إضافة»','إن ظهر خيار «فتح كتطبيق ويب» فاتركه مفعّلًا')+st('٤','<img src="icons/icon-192.png" alt="">','افتح غِراس من الأيقونة','ابدأ العدّ منها، فما تعدّه في المتصفح لا ينتقل إليها')+'</ol>'+
    '<button class="igh" id="iGo">التجربة في المتصفح أولًا</button></div>';
  document.body.appendChild(o);
  o.querySelector('#iGo').onclick=function(){ o.remove(); };
  var c=o.querySelector('#iCp'); if(c) c.onclick=function(){ var u=location.origin+location.pathname; (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){ c.textContent='نُسخ. افتح Safari والصقه'; }).catch(function(){ c.outerHTML='<input class="icp" readonly value="'+u+'">'; }); };
})();
