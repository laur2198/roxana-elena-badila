const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for (const [w,path,sel] of [[1440,'/','.portrait-img'],[390,'/','.portrait-img'],[1440,'/','.about-photo'],[1440,'/blog/ce-este-terapia-cognitiv-comportamentala/','.av'],[390,'/blog/ce-este-terapia-cognitiv-comportamentala/','.av']]){
 const p=await b.newPage({viewport:{width:w,height:900}});await p.goto('http://localhost:4321/roxana-elena-badila'+path,{waitUntil:'networkidle'});
 const r=await p.evaluate((sel)=>{const el=document.querySelector(sel);const cs=getComputedStyle(el);
  const stops=[...cs.backgroundImage.matchAll(/rgb\(([^)]+)\)/g)].map(m=>m[1].split(',').map(Number));
  const ang=parseFloat(cs.backgroundImage.match(/([\d.]+)deg/)[1])*Math.PI/180;
  const R=el.getBoundingClientRect();const tn=[...el.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());const rg=document.createRange();rg.selectNodeContents(tn);const T=rg.getBoundingClientRect();
  const dx=Math.sin(ang),dy=-Math.cos(ang);const L=Math.abs(R.width*dx)+Math.abs(R.height*dy);const cx=R.left+R.width/2,cy=R.top+R.height/2;
  const ts=[[T.left,T.top],[T.right,T.top],[T.left,T.bottom],[T.right,T.bottom]].map(([x,y])=>((x-cx)*dx+(y-cy)*dy)/L+.5);
  const at=t=>stops[0].map((v,i)=>v+(stops[1][i]-v)*t);
  const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
  const fg=cs.color.match(/\d+/g).map(Number);const ratio=c=>{const a=lum(fg),b=lum(c);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
  const tmax=Math.max(...ts);const worst=at(tmax);
  return {sel,tRange:[Math.min(...ts).toFixed(3),tmax.toFixed(3)],worstBg:'#'+worst.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('').toUpperCase(),ratio:ratio(worst).toFixed(2),fontSize:cs.fontSize};},sel);
 console.log(w,path,JSON.stringify(r));await p.close();}
await b.close()})();
