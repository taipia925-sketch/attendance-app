// Registrazione della guida v2: giornata «Oggi» → screenshot di fine mese → ferie → controllo → Excel.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs=require('fs'); const W=process.cwd()+'/'; const OUT=W+'frames3/'; fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const DUR=fs.readFileSync(W+'vid_dur3.txt','utf8').trim().split('\n').map(Number);
const TIMES=JSON.parse(fs.readFileSync(W+'days_times.json','utf8')).filter(t=>t.some(Boolean));
const PAGE=process.argv[2]||'v14_full.html';
(async()=>{
 const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:860},deviceScaleFactor:2,isMobile:true,hasTouch:true,colorScheme:'light',acceptDownloads:true,userAgent:'Mozilla/5.0 (Linux; Android 15; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'}); await ctx.clock.setFixedTime(new Date(2026,10,30,19,0,0));   // la guida si registra «come se» fosse il 30 novembre
 const p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ localStorage.clear(); localStorage.setItem('att_help_seen','1'); localStorage.setItem('att_name','MARIO ROSSI'); });
 await p.goto('http://127.0.0.1:8771/'+PAGE); await p.waitForTimeout(900);
 await p.evaluate(()=>{ NAMES.push('MARIO ROSSI'); fillSelect($('name'),NAMES,'MARIO ROSSI','—'); $('name').dispatchEvent(new Event('change',{bubbles:true}));
   S.commesse=[]; saveCommesse(); renderQuickLists();
   const t=new Date(); setMonth(t.getFullYear(),t.getMonth()+1);
   remember('nome','COLLAUDO PONTE'); remember('nome','SERVICE NAVE'); remember('titolo','COLL-02'); remember('titolo','STW/HAT');
   saveNow(); goStep(3); fullRender();
   const st=document.createElement('style'); st.textContent=`html{padding-top:30px}.toast{display:none!important}
 #__tap{position:fixed;z-index:99999;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;border:3px solid #1d45d4;background:rgba(29,69,212,.22);pointer-events:none;opacity:0;transition:left .38s cubic-bezier(.3,.7,.2,1),top .38s cubic-bezier(.3,.7,.2,1),opacity .2s,transform .18s} #__tap.on{opacity:1} #__tap.press{transform:scale(.7);background:rgba(29,69,212,.45)}
 .__co{position:fixed;z-index:99990;border:3px solid #1d45d4;border-radius:16px;box-shadow:0 0 0 7px rgba(29,69,212,.16);pointer-events:none;opacity:0;transition:opacity .4s}
 .__cl{position:fixed;z-index:99991;background:#1d45d4;color:#fff;font:700 14.5px InterA,system-ui,sans-serif;padding:8px 13px;border-radius:11px;pointer-events:none;opacity:0;transition:opacity .4s;white-space:nowrap;box-shadow:0 6px 18px rgba(10,17,40,.28)}
 .__co.on,.__cl.on{opacity:1}`; document.head.appendChild(st);
   const d=document.createElement('div'); d.id='__tap'; document.body.appendChild(d); });
 await p.waitForTimeout(500);
 const cdp=await ctx.newCDPSession(p); const frames=[];
 cdp.on('Page.screencastFrame',async f=>{ frames.push({ts:f.metadata.timestamp,data:f.data}); try{ await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}); }catch(e){} });
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:780,maxHeight:1720,everyNthFrame:1});
 const marks=[]; const wait=ms=>p.waitForTimeout(ms); let T0=0;
 const scene=i=>{ marks.push({i,t:Date.now()/1000}); T0=Date.now(); p.evaluate(()=>window.scrollTo({top:0,behavior:'smooth'})).catch(()=>{}); };
 const at=async s=>{ const need=s*1000-(Date.now()-T0); if(need>0) await wait(need); };
 const end=async i=>{ await at(DUR[i]+0.8); };
 const tap=async sel=>{
   const sc=await p.locator(sel).first().evaluate(el=>{ const r=el.getBoundingClientRect(); if(r.top<120||r.bottom>innerHeight-120){ el.scrollIntoView({block:'center',behavior:'smooth'}); return true; } return false; }).catch(()=>false); if(sc) await wait(600);
   const bb=await p.locator(sel).first().boundingBox({timeout:4000}).catch(()=>null); if(!bb){ await p.screenshot({path:W+'rec3_fail.png'}); throw new Error('non trovo '+sel); }
   const x=bb.x+bb.width/2, y=bb.y+bb.height/2;
   await p.evaluate(([x,y])=>{ const d=document.getElementById('__tap'); d.style.left=x+'px'; d.style.top=y+'px'; d.classList.add('on'); },[x,y]); await wait(340);
   await p.evaluate(()=>document.getElementById('__tap').classList.add('press')); await wait(190); await p.touchscreen.tap(x,y); await wait(160);
   await p.evaluate(()=>{ const d=document.getElementById('__tap'); d.classList.remove('press'); setTimeout(()=>d.classList.remove('on'),160); }); await wait(200); };
 const type=async(sel,txt)=>{ await tap(sel); await p.locator(sel).first().fill(''); await p.locator(sel).first().pressSequentially(txt,{delay:60}); await wait(300); };
 const callout=async(sel,text,ms,pos)=>{ await p.evaluate(([sel,text,pos])=>{ const e=document.querySelector(sel); if(!e) return; const r=e.getBoundingClientRect(); const o=document.createElement('div'); o.className='__co'; o.style.cssText=`left:${r.left-6}px;top:${r.top-6}px;width:${r.width+12}px;height:${r.height+12}px`;
     const l=document.createElement('div'); l.className='__cl'; l.textContent=text; document.body.appendChild(o); document.body.appendChild(l);
     const lw=l.getBoundingClientRect().width; const below=(pos==='below')||(r.top<110&&pos!=='above'); l.style.left=Math.max(10,Math.min(innerWidth-lw-10,r.left+r.width/2-lw/2))+'px'; l.style.top=(below?r.bottom+16:r.top-46)+'px';
     requestAnimationFrame(()=>{ o.classList.add('on'); l.classList.add('on'); }); window.__co=(window.__co||[]).concat([o,l]); },[sel,text,pos||'']);
   setTimeout(()=>p.evaluate(()=>{ (window.__co||[]).forEach(e=>e.classList.remove('on')); setTimeout(()=>{ (window.__co||[]).forEach(e=>e.remove()); window.__co=[]; },450); }).catch(()=>{}),ms); };


 // 0 · introduzione
 scene(0); await end(0);
 // 1 · installazione: la guida dentro l'app
 scene(1); await at(.5); await callout('#btnHelp','Guida',1800,'below'); await at(1.6); await tap('#btnHelp'); await at(3.0); await tap('[data-hv="choose"]'); await at(4.8); await tap('[data-dev="android"]');
 await at(6.8); await tap('.help-acts .primary'); await at(8.6); await tap('.help-acts .primary'); await at(10.4); await tap('.help-acts .primary'); await at(11.8); await end(1);
 await p.evaluate(()=>{ const d=document.getElementById('dlgHelp'); if(d.open) d.close(); });
 // 2 · commesse
 scene(2); await at(.4); await tap('#st1'); await at(1.6); await tap('#btnComList'); await at(3.2); await tap('#px_c_luogo'); await at(4.4); await tap('#pkBody .achip >> nth=4');
 await at(5.6); await tap('#px_c_cant'); await at(6.8); await tap('#pkBody .achip >> nth=2'); await at(8.0); await tap('#px_c_sist'); await at(9.2); await tap('#pkBody .achip >> nth=3'); await at(10.0); await tap('#btnComSave'); await at(10.9); await tap('#btnComClose'); await end(2);
 await p.evaluate(()=>{ const c=S.commesse[0]; const skip=[12,13,20,30]; S.days.forEach(d=>{ const k=calcDay(d); if(!k.fest&&!skip.includes(d.n)){ d.act='ASSISTENZA TECNICA'; d.com=c.id; d.nome='SERVICE NAVE'; d.titolo='STW/HAT'; } }); saveNow(); goStep(3); fullRender(); });
 // 3 · la giornata di oggi
 scene(3); await at(.8); await callout('#todayCard','Scheda Oggi',2200,'below'); await at(2.4); await tap('#todayCard'); await at(4.4);
 await callout('#dayBody .dsec:nth-of-type(2)','Come l’ultima giornata',2400,'below'); await at(6.2);
 await type('#dayBody [data-f="nome"]','COLLAUDO PONTE'); await at(9.4);
 await tap('#dayBody [data-recf="titolo"] [data-recv]'); await at(11.4);
 await tap('#dayClose'); await wait(2300); await end(3);
 // 4 · viaggio e navigazione
 scene(4); await at(.4); await tap('#todayCard'); await at(2.0); await tap('#addMore'); await at(3.0); await tap('[data-w="NAVIGAZIONE"]'); await at(4.4); await tap('[data-hf="z"]'); await at(5.6); await tap('#pkBody [data-v="3"]');
 await at(6.6); await type('#dayBody [data-f="note"]','Mare mosso'); await at(8.4); await tap('#dayClose'); await wait(1900); await end(4);
 // 5 · screenshot di fine mese
 scene(5); await at(.7); await callout('.calcard','Giallo: mancano gli orari',2200,'below'); await at(3.2); await tap('#drop1 .fakebtn'); await p.evaluate(()=>window.scrollTo({top:0,behavior:'smooth'}));
 await p.evaluate(t=>{ const skip=[12,13,20]; const w=S.days.filter(d=>!calcDay(d).fest&&!skip.includes(d.n)); w.forEach((d,k)=>{ d.t=t[k%t.length].slice(); });
   const d25=S.days.find(d=>d.n===25); d25.t=[d25.t[0],d25.t[1],d25.t[2],'','','']; SELTOUCH=false; ANIMPOP=2; fullRender(); saveWork(); S.sel=new Set(); renderCal(); },TIMES);
 await at(6.2); await callout('[data-day="2"]','Verde: a posto',2200); await at(9.6); await callout('[data-day="24"]','Rosso: da controllare',2600); await end(5);
 // 6 · ferie e più giorni
 scene(6); await at(.5); await tap('[data-day="11"]'); await tap('[data-day="12"]'); await tap('[data-day="19"]'); await at(3.4); await tap('#selGo'); await at(5.2); await tap('#btnSelApply'); await end(6);
 // 7 · controllo
 scene(7); await at(.5); await tap('#selGo'); await at(2.2); await tap('[data-tk="3"]'); await at(3.8); await tap('.pk-sug button >> nth=2'); await at(5.0); await tap('#dayClose'); await end(7);
 // 8 · scarica
 scene(8); await at(.5); await callout('#selBar','Mese completo',1500,'above'); await at(2.0); await tap('#selGo'); await at(4.0);
 const dlp=p.waitForEvent('download',{timeout:20000}).catch(()=>null); await tap('#btnDl'); await wait(600); if(await p.evaluate(()=>$('dlgAsk').open)) await tap('#askOk'); await dlp; await end(8);
 // 9 · chiusura (QR montato dopo)
 scene(9); await wait(600);
 const endT=Date.now()/1000; await cdp.send('Page.stopScreencast'); await b.close();
 const t00=frames[0].ts; const meta=frames.map((f,k)=>{ const fn=`f${String(k).padStart(5,'0')}.jpg`; fs.writeFileSync(OUT+fn,Buffer.from(f.data,'base64')); return {file:fn,ts:f.ts-t00}; });
 fs.writeFileSync(W+'frames3.json',JSON.stringify({frames:meta,marks:marks.map(m=>({i:m.i,t:m.t-t00})),end:endT-t00}));
 console.log('frame',frames.length,'durata',(endT-t00).toFixed(1),'s; scene',marks.map(m=>(m.t-t00).toFixed(1)).join(' '),'| errori JS:',errs.length?errs:'nessuno');
})();
