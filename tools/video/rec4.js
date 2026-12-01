// Guida video v4: tutorial GUIDATO. Ogni frase evidenzia ciò di cui parla (riflettore + etichetta) e il tocco avviene
// solo quando la voce lo dice. I tempi delle frasi vengono da script4.json (misurati sull'audio).
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs=require('fs'); const W=process.cwd()+'/'; const OUT=W+'frames4/'; fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const DUR=fs.readFileSync(W+'vid_dur3.txt','utf8').trim().split('\n').map(Number);
const TIMES=JSON.parse(fs.readFileSync(W+'days_times.json','utf8')).filter(t=>t.some(Boolean));
const PAGE=process.argv[2]||'v14_full.html';
(async()=>{
 const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:860},deviceScaleFactor:2,isMobile:true,hasTouch:true,colorScheme:'light',acceptDownloads:true,userAgent:'Mozilla/5.0 (Linux; Android 15; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'});
 await ctx.clock.setFixedTime(new Date(2026,10,30,19,0,0));
 const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ localStorage.clear(); localStorage.setItem('att_help_seen','1'); localStorage.setItem('att_name','MARIO ROSSI'); });
 await p.goto('http://127.0.0.1:8771/'+PAGE); await p.waitForTimeout(900);
 await p.evaluate(()=>{ NAMES.push('MARIO ROSSI'); fillSelect($('name'),NAMES,'MARIO ROSSI','—'); $('name').dispatchEvent(new Event('change',{bubbles:true}));
   S.commesse=[]; saveCommesse(); renderQuickLists(); const t=new Date(); setMonth(t.getFullYear(),t.getMonth()+1);
   remember('nome','COLLAUDO PONTE'); remember('nome','SERVICE NAVE'); remember('titolo','COLL-02'); remember('titolo','STW/HAT'); saveNow(); goStep(3); fullRender();
   const st=document.createElement('style'); st.textContent=`html{padding-top:30px}.toast{display:none!important}
 #__tap{position:fixed;z-index:99999;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;border:3px solid #fff;background:rgba(29,69,212,.55);box-shadow:0 0 0 3px rgba(29,69,212,.5);pointer-events:none;opacity:0;transition:left .26s cubic-bezier(.3,.7,.2,1),top .26s cubic-bezier(.3,.7,.2,1),opacity .18s,transform .14s} #__tap.on{opacity:1} #__tap.press{transform:scale(.68)}
 #__sp{position:fixed;z-index:99990;border-radius:16px;box-shadow:0 0 0 3000px rgba(8,13,32,.32),0 0 0 3px rgba(255,255,255,.95),0 0 0 9px rgba(29,69,212,.6);pointer-events:none;transition:left .45s ease,top .45s ease,width .45s ease,height .45s ease,opacity .35s;opacity:0}
 #__sp.on{opacity:1}
 #__spl{position:fixed;z-index:99991;background:#1d45d4;color:#fff;font:700 15px InterA,system-ui,sans-serif;padding:8px 14px;border-radius:11px;pointer-events:none;opacity:0;transition:left .45s ease,top .45s ease,opacity .35s;white-space:nowrap;box-shadow:0 6px 18px rgba(10,17,40,.35)}
 #__spl.on{opacity:1}`; document.head.appendChild(st);
   const top=()=>{ for(const id of ['dlgPick','dlgAsk','dlgDone','dlgDay','dlgSel','dlgCom','dlgHelp','dlgMore']){ const d=document.getElementById(id); if(d&&d.open) return d; } return document.body; };
   const mk=(id,tag)=>{ let e=document.getElementById(id); if(!e){ e=document.createElement(tag||'div'); e.id=id; } return e; };
   window.__dot=(x,y,on)=>{ const d=mk('__tap'); const c=top(); if(d.parentNode!==c) c.appendChild(d); d.style.left=x+'px'; d.style.top=y+'px'; d.classList.toggle('on',on!==false); return true; };
   window.__press=v=>document.getElementById('__tap').classList.toggle('press',v);
   window.__dotoff=()=>{ const d=document.getElementById('__tap'); if(d) d.classList.remove('on','press'); };
   window.__spot=(r,label,inDlg)=>{ const ov=mk('__sp'), lb=mk('__spl'); const c=inDlg?top():document.body; if(ov.parentNode!==c){ ov.style.transition='none'; c.appendChild(ov); c.appendChild(lb); void ov.offsetWidth; ov.style.transition=''; }
     const pad=7; ov.style.left=(r.x-pad)+'px'; ov.style.top=(r.y-pad)+'px'; ov.style.width=(r.w+2*pad)+'px'; ov.style.height=(r.h+2*pad)+'px'; ov.classList.add('on');
     lb.textContent=label||''; lb.classList.toggle('on',!!label); if(label){ const lw=lb.getBoundingClientRect().width||120; const below=(r.y+r.h+60<innerHeight); lb.style.left=Math.max(10,Math.min(innerWidth-lw-10,r.x+r.w/2-lw/2))+'px'; lb.style.top=(below?(r.y+r.h+pad+14):(r.y-pad-48))+'px'; } };
   window.__unspot=()=>{ const ov=document.getElementById('__sp'), lb=document.getElementById('__spl'); if(ov) ov.classList.remove('on'); if(lb) lb.classList.remove('on'); }; });
 await p.waitForTimeout(500);
 const cdp=await ctx.newCDPSession(p); const frames=[];
 cdp.on('Page.screencastFrame',async f=>{ frames.push({ts:f.metadata.timestamp,data:f.data}); try{ await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}); }catch(e){} });
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:780,maxHeight:1720,everyNthFrame:1});
 const marks=[]; const wait=ms=>p.waitForTimeout(ms); let T0=0;
 const scene=i=>{ marks.push({i,t:Date.now()/1000}); T0=Date.now(); };
 const A=async s=>{ const need=(s+0.35)*1000-(Date.now()-T0); if(need>0) await wait(need); };     // istante della VOCE (l'audio parte 0,35 s dopo l'inizio scena)
 const end=async i=>{ await A(DUR[i]+0.6); };
 const box=async sel=>{ const l=p.locator(sel).first(); const bb=await l.boundingBox({timeout:3000}).catch(()=>null); return bb; };
 const reveal=async sel=>{ const sc=await p.locator(sel).first().evaluate(el=>{ const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2; const hit=(x>=0&&y>=0&&x<=innerWidth&&y<=innerHeight)?document.elementFromPoint(x,y):null; if(hit && el.contains(hit)) return 0; const inD=!!el.closest('dialog'); el.scrollIntoView({block:'center',behavior:inD?'instant':'smooth'}); return inD?1:2; }).catch(()=>0); if(sc===2) await wait(600); else if(sc===1) await wait(120); };
 const spot=async(sels,label)=>{ const arr=[].concat(sels); let u=null, dlg=false; await reveal(arr[0]);
   for(const s of arr){ const l=p.locator(s).first(); const bb=await l.boundingBox({timeout:2500}).catch(()=>null); if(!bb) continue; if(await l.evaluate(el=>!!el.closest('dialog[open]')).catch(()=>false)) dlg=true;
     u=u?{x:Math.min(u.x,bb.x),y:Math.min(u.y,bb.y),w:Math.max(u.x+u.w,bb.x+bb.width)-Math.min(u.x,bb.x),h:Math.max(u.y+u.h,bb.y+bb.height)-Math.min(u.y,bb.y)}:{x:bb.x,y:bb.y,w:bb.width,h:bb.height}; }
   if(!u){ console.log('spot: non trovo',arr.join('|')); return; } await p.evaluate(([r,l,d])=>window.__spot(r,l,d),[u,label||'',dlg]); };
 const unspot=()=>p.evaluate(()=>window.__unspot());
 const tap=async sel=>{
   await reveal(sel);
   const bb=await box(sel); if(!bb){ await p.screenshot({path:W+'rec4_fail.png'}); throw new Error('non trovo '+sel); }
   const x=bb.x+bb.width/2, y=bb.y+bb.height/2;
   await p.evaluate(([x,y])=>window.__dot(x,y),[x,y]); await wait(270);
   await p.evaluate(()=>window.__press(true)); await wait(130); await p.touchscreen.tap(x,y); await wait(90);
   await p.evaluate(()=>window.__press(false)); await wait(120); await p.evaluate(()=>window.__dotoff()); await wait(120); };
 const type=async(sel,txt)=>{ await tap(sel); await p.locator(sel).first().fill(''); await p.locator(sel).first().pressSequentially(txt,{delay:70}); await wait(200); };
 const quiet=async()=>{ await unspot(); };

 // ───── 0 · introduzione ─────
 scene(0); await A(2.2); await spot('.mtitle','Il mese da compilare'); await A(4.4); await spot('#st4','Excel pronto, con le formule'); await A(6.8); await quiet(); await end(0);
 // ───── 1 · installazione (guida dentro l'app) ─────
 scene(1); await A(0.1); await spot('#btnHelp','Guida dell’app'); await A(1.2); await tap('#btnHelp'); await A(2.8); await spot('[data-hv="choose"]','Installa l’app'); await A(3.6); await tap('[data-hv="choose"]');
 await A(4.4); await spot('[data-dev="android"]','Il tuo telefono'); await A(5.3); await tap('[data-dev="android"]');
 await A(6.7); await spot('.hstep.now','Segui i passi'); await A(7.9); await tap('.help-acts .primary'); await A(8.4); await spot('.hstep.now');
 await A(9.8); await tap('.help-acts .primary'); await A(10.2); await spot('.hstep.now'); await A(11.3); await tap('.help-acts .primary'); await A(11.6); await spot('.hstep.now');
 await A(12.2); await tap('.help-acts .primary'); await quiet(); await end(1);
 await p.evaluate(()=>{ const d=document.getElementById('dlgHelp'); if(d.open) d.close(); });
 // ───── 2 · commesse ─────
 scene(2); await A(0.1); await spot('#st1','Profilo'); await A(1.3); await tap('#st1'); await A(2.6); await spot('#btnComList','Le mie commesse'); await A(3.5); await tap('#btnComList');
 await A(5.0); await spot('#px_c_luogo','Luogo'); await tap('#px_c_luogo'); await spot('#pkBody .achip >> nth=4'); await tap('#pkBody .achip >> nth=4');
 await A(6.8); await spot('#px_c_cant','Cantiere'); await tap('#px_c_cant'); await spot('#pkBody .achip >> nth=2'); await tap('#pkBody .achip >> nth=2');
 await A(8.4); await spot('#px_c_sist','Sistema'); await tap('#px_c_sist'); await spot('#pkBody .achip >> nth=3'); await tap('#pkBody .achip >> nth=3');
 await A(9.9); await spot('#btnComSave','Salva: una volta sola'); await A(10.6); await tap('#btnComSave'); await quiet(); await end(2);
 console.log('commesse:',await p.evaluate(()=>S.commesse.length)); await p.screenshot({path:W+'rec4_dbg.png'}); await p.evaluate(()=>{ const d=document.getElementById('dlgCom'); if(d.open) d.close(); const c=S.commesse[0]; const skip=[12,13,20,30]; S.days.forEach(x=>{ const k=calcDay(x); if(!k.fest&&!skip.includes(x.n)){ x.act='ASSISTENZA TECNICA'; x.com=c.id; x.nome='SERVICE NAVE'; x.titolo='STW/HAT'; } }); saveNow(); goStep(3); fullRender(); });
 // ───── 3 · la giornata di oggi ─────
 scene(3); await A(1.4); await spot('#todayCard','Scheda Oggi'); await A(3.6); await tap('#todayCard');
 await A(5.5); await spot(['#dayBody .dsec:nth-of-type(1)','#dayBody .dsec:nth-of-type(2)'],'Già compilate come ieri');
 await A(8.8); await spot('#dayBody [data-f="nome"]','Denominazione'); await type('#dayBody [data-f="nome"]','COLLAUDO PONTE');
 await A(10.7); await spot('#dayBody [data-recf="titolo"]','Titolo: scegli tra i recenti'); await A(11.3); await tap('#dayBody [data-recf="titolo"] [data-recv]');
 await A(12.6); await spot('#dayClose','OK'); await A(13.0); await tap('#dayClose'); await A(13.95); await spot('#doneCount','Gli orari a fine mese'); await A(15.3); await quiet(); await wait(1700); await end(3);
 await p.evaluate(()=>{ const d=document.getElementById('dlgDone'); if(d.open) d.close(); });
 // ───── 4 · viaggio e navigazione ─────
 scene(4); await A(0.5); await tap('#todayCard'); await A(2.2); await spot('#addMore','Viaggio, navigazione, note'); await A(2.9); await tap('#addMore');
 await A(5.3); await spot('[data-w="NAVIGAZIONE"]','Scegli il tipo'); await A(5.8); await tap('[data-w="NAVIGAZIONE"]'); await A(6.35); await spot('[data-hf="z"]','Indica le ore'); await tap('[data-hf="z"]'); await spot('#pkBody [data-v="3"]'); await A(7.5); await tap('#pkBody [data-v="3"]');
 await A(8.2); await spot('#dayClose','OK'); await A(9.0); await tap('#dayClose'); await quiet(); await wait(900); await end(4);
 await p.evaluate(()=>{ const d=document.getElementById('dlgDone'); if(d.open) d.close(); });
 // ───── 5 · screenshot di fine mese ─────
 scene(5); await A(0.1); await spot('.calcard','Giorni gialli: mancano gli orari'); await A(1.4); await spot('#drop1','Gli screenshot'); await A(3.2); await tap('#drop1 .fakebtn');
 await p.evaluate(()=>window.scrollTo({top:0,behavior:'smooth'}));
 await A(4.4); await p.evaluate(t=>{ const skip=[12,13,20]; const w=S.days.filter(d=>!calcDay(d).fest&&!skip.includes(d.n)); w.forEach((d,k)=>{ d.t=t[k%t.length].slice(); });
   const d25=S.days.find(d=>d.n===25); d25.t=[d25.t[0],d25.t[1],d25.t[2],'','','']; const d26=S.days.find(d=>d.n===26); d26.nome=''; SELTOUCH=false; ANIMPOP=2; fullRender(); saveWork(); S.sel=new Set(); renderCal(); },TIMES);
 await A(5.7); await spot('.calcard','Gli orari vanno ai giorni giusti'); await A(8.8); await spot('[data-day="2"]','Verde: a posto'); await A(10.7); await spot('[data-day="25"]','Giallo: da completare'); await A(12.2); await spot('[data-day="24"]','Rosso: da controllare'); await A(13.5); await quiet(); await end(5);
 await p.evaluate(()=>{ const d=S.days.find(x=>x.n===26); d.nome='SERVICE NAVE'; saveNow(); renderCal(); });
 // ───── 6 · ferie: più giorni insieme ─────
 scene(6); await A(0.2); await spot('[data-day="11"]','Ferie'); await A(1.7); await tap('[data-day="11"]'); await tap('[data-day="12"]'); await tap('[data-day="19"]');
 await A(3.4); await spot('#selGo','Modifica'); await A(3.9); await tap('#selGo'); await A(5.0); await spot('[data-bact="FERIE"]','Ferie già scelto'); await A(6.3); await spot('#btnSelApply','Applica a tutti'); await A(6.7); await tap('#btnSelApply'); await quiet(); await end(6);
 // ───── 7 · orario mancante ─────
 scene(7); await A(0.2); await spot('[data-day="24"]','Orario mancante'); await A(3.0); await spot('#selGo','Controlla'); await A(3.5); await tap('#selGo');
 await A(4.5); await spot('[data-tk="3"]','Aggiungi l’orario'); await A(4.9); await tap('[data-tk="3"]'); await A(5.4); await spot('.pk-sug button >> nth=2'); await A(5.8); await tap('.pk-sug button >> nth=2'); await A(6.4); await tap('#dayClose'); await quiet(); await end(7);
 // ───── 8 · scarica ─────
 scene(8); await A(1.3); await spot('#selBar','Mese completo'); await A(3.9); await tap('#selGo'); await A(5.2); await spot(['.sigline','#sigDate'],'Firma e data'); await A(7.1); await spot('#btnDl','Scarica Excel');
 await A(7.7); const dlp=p.waitForEvent('download',{timeout:20000}).catch(()=>null); await tap('#btnDl'); await wait(500); if(await p.evaluate(()=>$('dlgAsk').open)) await tap('#askOk'); await dlp; await quiet(); await end(8);
 // ───── 9 · chiusura ─────
 scene(9); await wait(700);
 const endT=Date.now()/1000; await cdp.send('Page.stopScreencast'); await b.close();
 const t00=frames[0].ts; const meta=frames.map((f,k)=>{ const fn=`f${String(k).padStart(5,'0')}.jpg`; fs.writeFileSync(OUT+fn,Buffer.from(f.data,'base64')); return {file:fn,ts:f.ts-t00}; });
 fs.writeFileSync(W+'frames4.json',JSON.stringify({frames:meta,marks:marks.map(m=>({i:m.i,t:m.t-t00})),end:endT-t00}));
 console.log('frame',frames.length,'durata',(endT-t00).toFixed(1),'s; scene',marks.map(m=>(m.t-t00).toFixed(1)).join(' '),'| errori JS:',errs.length?errs:'nessuno');
})();
