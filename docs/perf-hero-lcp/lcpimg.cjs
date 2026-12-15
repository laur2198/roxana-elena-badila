const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for (const [w,h,dsf] of [[390,844,3],[390,844,2],[1440,900,1],[1440,900,2]]) {
 const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dsf}); const p=await ctx.newPage(); const cdp=await ctx.newCDPSession(p); await cdp.send('Network.enable');
 const reqs={}; let t0=null;
 cdp.on('Network.requestWillBeSent',e=>{ if(e.type==='Document'&&!t0) t0=e.timestamp; reqs[e.requestId]={url:e.request.url,type:e.type,init:e.initiator.type,initUrl:(e.initiator.url||'').split('/').pop(),prio:e.request.initialPriority,t:e.timestamp}; });
 cdp.on('Network.loadingFinished',e=>{ if(reqs[e.requestId]) {reqs[e.requestId].bytes=e.encodedDataLength; reqs[e.requestId].end=e.timestamp;} });
 await p.goto(`http://localhost:${process.argv[2]}/roxana-elena-badila/`,{waitUntil:'networkidle'});
 const img=await p.evaluate(()=>{const i=document.querySelector('.coperta img'); const r=i.getBoundingClientRect(); return {cur:i.currentSrc.split('/').pop(), sizes:i.getAttribute('sizes'), fp:i.getAttribute('fetchpriority'), loading:i.getAttribute('loading'), slot:Math.round(r.width)};});
 const html=await (await p.request.get(`http://localhost:${process.argv[2]}/roxana-elena-badila/`)).text();
 const inHtml=/<img[^>]*fetchpriority="high"[^>]*IMG_9806|<img[^>]*IMG_9806[^>]*fetchpriority="high"/.test(html);
 const r=Object.values(reqs).find(x=>x.url.includes('IMG_9806')); const css=Object.values(reqs).filter(x=>x.type==='Stylesheet');
 const ms=x=>Math.round((x-t0)*1000);
 console.log(`${w}px dsf${dsf}: slot ${img.slot}px → ${img.cur} | ${r.bytes} B | init=${r.init} prio=${r.prio} start=${ms(r.t)}ms (CSS start ${css.map(c=>ms(c.t)).join(',')}ms) | fetchpriority în HTML: ${inHtml} | loading=${img.loading}`);
 if (w===390&&dsf===3) console.log('  sizes="'+img.sizes+'"');
 await ctx.close(); }
await b.close()})();
