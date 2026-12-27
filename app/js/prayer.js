/* غِراس — حساب مواقيت الصلاة دون إنترنت (تقريبي بدقة دقيقة أو دقيقتين، للتذكير فقط) */
(function(){
const rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI;
const fix=(a,b)=>{ a=a-b*Math.floor(a/b); return a<0?a+b:a; };
function sun(jd){
  const D=jd-2451545.0, g=fix(357.529+0.98560028*D,360), q=fix(280.459+0.98564736*D,360);
  const L=fix(q+1.915*Math.sin(rad(g))+0.020*Math.sin(rad(2*g)),360), e=23.439-0.00000036*D;
  const RA=deg(Math.atan2(Math.cos(rad(e))*Math.sin(rad(L)),Math.cos(rad(L))))/15;
  return { decl:deg(Math.asin(Math.sin(rad(e))*Math.sin(rad(L)))), eqt:q/15-fix(RA,24) };
}
function julian(y,m,d){ if(m<=2){y-=1;m+=12;} const A=Math.floor(y/100), B=2-A+Math.floor(A/4); return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5; }
// returns UTC hours
function times(date, lat, lng, fajrA, isha){
  const jd=julian(date.getFullYear(),date.getMonth()+1,date.getDate())-lng/360;
  const {decl,eqt}=sun(jd+0.5);
  const dhuhr=12-lng/15-eqt;
  const ha=alt=>deg(Math.acos((Math.sin(rad(alt))-Math.sin(rad(decl))*Math.sin(rad(lat)))/(Math.cos(rad(decl))*Math.cos(rad(lat)))))/15;
  const sunrise=dhuhr-ha(-0.833), maghrib=dhuhr+ha(-0.833);
  const asrAlt=deg(Math.atan(1/(1+Math.tan(rad(Math.abs(lat-decl))))));
  const asr=dhuhr+ha(asrAlt);
  const night=24-(maghrib-sunrise);
  let fajr=dhuhr-ha(-fajrA); if(isNaN(fajr)) fajr=sunrise-night/7;
  let ishaT = typeof isha==='string' ? maghrib+parseFloat(isha)/60 : dhuhr+ha(-isha); if(isNaN(ishaT)) ishaT=maghrib+night/7;
  return {fajr,sunrise,dhuhr,asr,maghrib,isha:ishaT};
}
function toDate(date,h){ const d=new Date(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate(),0,0,0)); return new Date(d.getTime()+h*3600000); }
window.Prayer={
  city(id){ return (window.CITIES.find(c=>c[0]===id)||window.CITIES[0]); },
  day(date, cityId){ const c=this.city(cityId), t=times(date,c[2],c[3],c[4],c[5]); const o={}; for(const k in t) o[k]=toDate(date,t[k]); return o; },
  period(now, cityId){ now=now||new Date(); const t=this.day(now,cityId); return (now>=t.fajr && now<t.asr) ? 'am' : 'pm'; },
  fmt(d){ return d.toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'}); }
};
})();
