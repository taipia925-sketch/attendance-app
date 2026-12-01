// Guida video v4: tutorial GUIDATO. Ogni frase evidenzia ciò di cui parla (riflettore + etichetta) e il tocco avviene
// solo quando la voce lo dice. I tempi delle frasi vengono da script4.json (misurati sull'audio).
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs=require('fs'); const W=process.cwd()+'/'; const OUT=W+'frames5/'; fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const DUR=fs.readFileSync(W+'vid_dur5.txt','utf8').trim().split('\n').map(Number);
const TIMES=JSON.parse(fs.readFileSync(W+'days_times.json','utf8')).filter(t=>t.some(Boolean));
const PAGE=process.argv[2]||'v14_full.html';
(async()=>{
 const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:860},deviceScaleFactor:2,isMobile:true,hasTouch:true,colorScheme:'light',acceptDownloads:true,userAgent:'Mozilla/5.0 (Linux; Android 15; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'});
 await ctx.clock.setFixedTime(new Date(2026,10,30,19,0,0));
 const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ localStorage.clear(); localStorage.setItem('att_help_seen','1'); localStorage.setItem('att_name','MARIO ROSSI'); });
 await p.goto('http://127.0.0.1:8771/'+PAGE); await p.waitForTimeout(900);
 await p.evaluate(()=>{ NAMES.length=0; NAMES.push('LUCA BIANCHI','MARIO ROSSI','PAOLO NERI','ANDREA VERDI','GIULIA MARINI'); localStorage.setItem('att_name','MARIO ROSSI'); fillSelect($('name'),NAMES,'MARIO ROSSI','—'); $('name').dispatchEvent(new Event('change',{bubbles:true}));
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
 // gate: pagina d'accesso reale (tools/gate.html) in un iframe sopra l'app, con invio simulato
 await p.evaluate(()=>{ const f=document.createElement('iframe'); f.id='__gate'; f.src='gate_demo.html'; f.style.cssText='position:fixed;left:0;right:0;bottom:0;top:30px;width:100%;height:calc(100% - 30px);border:0;z-index:99000;background:#fff;transition:opacity .5s'; document.body.appendChild(f); });
 await p.waitForTimeout(900);
 await p.frameLocator('#__gate').locator('#f').evaluate(f=>{ f.addEventListener('submit',e=>{ e.preventDefault(); e.stopImmediatePropagation(); const m=document.getElementById('m'); m.className='wait'; m.textContent="Apro l'app…"; },true); });
 await p.keyboard.press('Escape');
 const cdp=await ctx.newCDPSession(p); const frames=[];
 cdp.on('Page.screencastFrame',async f=>{ frames.push({ts:f.metadata.timestamp,data:f.data}); try{ await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}); }catch(e){} });
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:780,maxHeight:1720,everyNthFrame:1});
 const marks=[]; const wait=ms=>p.waitForTimeout(ms); let T0=0;
 const scene=i=>{ marks.push({i,t:Date.now()/1000}); T0=Date.now(); };
 const A=async s=>{ const need=(s+0.35)*1000-(Date.now()-T0); if(need>0) await wait(need); };
 const end=async i=>{ await A(DUR[i]+0.6); };
const L=sel=>sel.startsWith('F:')?p.frameLocator('#__gate').locator(sel.slice(2)).first():p.locator(sel).first();
 const box=async sel=>{ const l=L(sel); const bb=await l.boundingBox({timeout:3000}).catch(()=>null); return bb; };
 const reveal=async sel=>{ if(sel.startsWith('F:')) return; const sc=await p.locator(sel).first().evaluate(el=>{ const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2; const hit=(x>=0&&y>=0&&x<=innerWidth&&y<=innerHeight)?document.elementFromPoint(x,y):null; if(hit && el.contains(hit)) return 0; const inD=!!el.closest('dialog'); el.scrollIntoView({block:'center',behavior:inD?'instant':'smooth'}); return inD?1:2; }).catch(()=>0); if(sc===2) await wait(600); else if(sc===1) await wait(120); };
 const spot=async(sels,label)=>{ const arr=[].concat(sels); let u=null, dlg=false; await reveal(arr[0]);
   for(const s of arr){ const l=L(s); const bb=await l.boundingBox({timeout:2500}).catch(()=>null); if(!bb) continue; if(!s.startsWith('F:') && await l.evaluate(el=>!!el.closest('dialog[open]')).catch(()=>false)) dlg=true;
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
 const type=async(sel,txt)=>{ await tap(sel); await L(sel).fill(''); await L(sel).pressSequentially(txt,{delay:70}); await wait(200); };
 const quiet=async()=>{ await unspot(); };

  const pick=async sel=>{ const on=await L(sel).evaluate(e=>e.classList.contains('on')||e.getAttribute('aria-pressed')==='true').catch(()=>false); if(on){ await spot(sel); await wait(450); } else await tap(sel); };
 const CLOSE=id=>p.evaluate(i=>{ const d=document.getElementById(i); if(d&&d.open) d.close(); },id);
 const unG=async()=>{ await p.evaluate(()=>{ const f=document.getElementById('__gate'); f.style.opacity=0; }); await wait(600); await p.evaluate(()=>document.getElementById('__gate').remove()); };
 // ───── 0 · introduzione (si vede già la pagina d'accesso) ─────
 scene(0); await A(2.4); await spot('F:h1','Attendance'); await A(7.0); await quiet(); await end(0);
 // ───── 1 · accesso ─────
 scene(1); await A(2.0); await spot('F:h1','Indirizzo dell’app'); await A(3.7); await spot('F:.logo','Oppure il codice QR'); await A(6.0); await spot('F:#c','Codice d’accesso'); await A(6.6); await tap('F:#c'); await p.frameLocator('#__gate').locator('#c').pressSequentially('••••••••',{delay:110}); await A(9.6); await spot('F:#c');
 await A(10.2); await spot('F:#b','Apri'); await A(10.7); await tap('F:#b'); await A(11.2); await quiet(); await end(1); await unG();
 // ───── 2 · installazione (guida dentro l'app) ─────
 scene(2); await A(0.2); await spot('#btnHelp','Guida dell’app'); await A(3.4); await tap('#btnHelp'); await A(5.2); await spot('[data-hv="choose"]','Installa l’app'); await A(5.9); await tap('[data-hv="choose"]');
 await A(7.0); await spot('[data-dev="android"]','Il tuo telefono'); await A(8.1); await tap('[data-dev="android"]');
 await A(9.4); await spot('.hstep.now','Segui i passi'); await A(10.0); await tap('.help-acts .primary'); await A(10.9); await tap('.help-acts .primary'); await A(11.7); await tap('.help-acts .primary'); await A(12.3); await tap('.help-acts .primary'); await A(12.6); await spot('.help-acts .primary'); await quiet(); await end(2);
 await CLOSE('dlgHelp');
 // ───── 3 · profilo: i tuoi dati ─────
 scene(3); await A(0.1); await spot('#st1','Profilo'); await A(1.5); await tap('#st1'); await A(2.9); await spot('#px_name','Il tuo nome'); await A(3.3); await tap('#px_name');
 await A(4.3); await spot('#pkBody','Scegli dall’elenco'); await A(5.2); await tap('#pkBody button:has-text("MARIO ROSSI")'); await A(6.3); await spot('#px_name','Dati solo tuoi'); await A(8.4); await quiet(); await end(3);
 // ───── 4 · commesse ─────
 scene(4); await A(0.1); await spot('#btnComList','Le mie commesse'); await A(4.3); await tap('#btnComList');
 await A(6.3); await spot('#px_c_luogo','Luogo'); await A(6.8); await tap('#px_c_luogo'); await spot('#pkBody .achip >> nth=4'); await A(7.4); await tap('#pkBody .achip >> nth=4');
 await A(8.0); await spot('#px_c_cant','Cantiere'); await A(8.4); await tap('#px_c_cant'); await spot('#pkBody .achip >> nth=2'); await A(9.0); await tap('#pkBody .achip >> nth=2');
 await A(9.5); await spot('#px_c_sist','Sistema'); await A(9.9); await tap('#px_c_sist'); await spot('#pkBody .achip >> nth=3'); await A(10.5); await tap('#pkBody .achip >> nth=3');
 await A(11.0); await spot('#btnComSave','Salva'); await A(11.6); await tap('#btnComSave'); await A(12.4); await quiet(); await end(4);
 await CLOSE('dlgCom');
 await p.evaluate(()=>{ remember('nome','COLLAUDO PONTE'); remember('nome','SERVICE NAVE'); remember('titolo','COLL-02'); remember('titolo','STW/HAT'); });
 // ───── 5 · calendario: giorni insieme ─────
 scene(5); await A(0.1); await spot('#st3','Mese'); await A(1.9); await tap('#st3'); await A(2.8); await spot('.calcard','Il calendario');
 await A(3.3); await spot(['#cPrev','#cNext'],'Scegli il mese'); await A(4.4); await tap('#cPrev'); await A(5.2); await tap('#cNext'); await quiet();
 await A(6.2); for(const d of [2,3,4,5,6]){ await tap(`[data-day="${d-1}"]`); } 
 await A(9.3); await spot('#selBar','5 giorni scelti'); await A(10.0); await tap('#selGo');
 await A(11.0); await spot(['#actChips','#comChips'],'Attività e commessa'); await A(11.6); await pick('#actChips [data-bact="ASSISTENZA TECNICA"]'); await A(12.2); await pick('#comChips .achip >> nth=0');
 await A(13.3); await spot('#q_nome','Denominazione'); await type('#q_nome','SERVICE NAVE'); await A(14.4); await spot('#q_titolo','Titolo attività'); await tap('#recTitolo [data-recv] >> nth=0');
 await A(15.9); await spot(['#selTitle','#selSub'],'Tutti i giorni scelti insieme');
 await A(19.6); await spot('#addTravel','Viaggio o navigazione'); await A(21.6); await tap('#addTravel'); await A(22.5); await spot('#wChips','Scegli il tipo'); await tap('#wChips [data-bw="NAVIGAZIONE"]');
 await A(23.2); await spot('#hBtn','Le ore'); await tap('#hBtn'); await spot('#pkBody [data-v="3"]'); await A(24.1); await tap('#pkBody [data-v="3"]');
 await A(25.0); await spot('#btnSelApply','Applica'); await A(25.4); await tap('#btnSelApply'); await A(26.2); await quiet(); await end(5);
 await p.evaluate(()=>{ S.days.forEach(d=>{ d.w=''; d.y=''; d.z=''; }); saveNow(); renderCal(); });
 // ───── 6 · assenze ─────
 scene(6); await A(0.2); await spot(['[data-day="11"]','[data-day="12"]'],'Ferie, malattia…'); await A(3.5); await tap('[data-day="11"]'); await tap('[data-day="12"]');
 await A(4.9); await spot('#selGo','Modifica'); await A(5.2); await tap('#selGo'); await A(5.9); await spot('[data-bact="FERIE"]','L’assenza'); await A(6.4); await spot('#btnSelApply','Applica'); await A(6.7); await tap('#btnSelApply'); await quiet(); await end(6);
 
 // dati del resto del mese (non raccontati): come se i giorni fossero già compilati
 await p.evaluate(()=>{ const c=S.commesse[0]; const done=[2,3,4,5,6,12,13,30]; S.days.forEach(x=>{ const k=calcDay(x); if(!k.fest&&[1,2,3,4,5].includes(new Date(2026,10,x.n).getDay())&&!done.includes(x.n)){ x.act='ASSISTENZA TECNICA'; x.com=c.id; x.nome='SERVICE NAVE'; x.titolo='STW/HAT'; } }); S.days.forEach(x=>{ const g=new Date(2026,10,x.n).getDay(); if(g===0||g===6){ x.act=''; x.com=''; x.nome=''; x.titolo=''; x.t=['','','','','','']; x.w=''; } }); saveNow(); renderCal(); });
 // ───── 7 · screenshot di fine mese ─────
 scene(7); await A(0.1); await spot('.calcard','Giorni da completare'); await A(2.0); await spot('#drop1','Screenshot'); await A(4.0); await tap('#drop1 .fakebtn');
 await p.evaluate(()=>window.scrollTo({top:0,behavior:'smooth'}));
 await A(5.3); await p.evaluate(t=>{ const skip=[12,13,30]; const w=S.days.filter(d=>!calcDay(d).fest&&[1,2,3,4,5].includes(new Date(2026,10,d.n).getDay())&&!skip.includes(d.n)); w.forEach((d,k)=>{ d.t=t[k%t.length].slice(); });
   const d25=S.days.find(d=>d.n===25); d25.t=[d25.t[0],d25.t[1],d25.t[2],'','','']; const d26=S.days.find(d=>d.n===26); d26.nome=''; SELTOUCH=false; ANIMPOP=2; fullRender(); saveWork(); S.sel=new Set(); renderCal(); },TIMES);
 await A(7.9); await spot('.calcard','Gli orari arrivano da soli'); await A(10.4); await spot('[data-day="1"]','Verde: a posto'); await A(12.3); await spot('[data-day="25"]','Giallo: da completare'); await A(13.9); await spot('[data-day="24"]','Rosso: da controllare'); await A(15.3); await quiet(); await end(7);
 await p.evaluate(()=>{ const d=S.days.find(x=>x.n===26); d.nome='SERVICE NAVE'; saveNow(); renderCal(); });
 
 // ───── 8 · la giornata di oggi, ogni sera ─────
 scene(8); await A(0.3); await spot('#todayCard','Ogni sera'); await A(3.5); await tap('#todayCard');
 await A(5.2); await spot(['#dayBody .dsec:nth-of-type(1)','#dayBody .dsec:nth-of-type(2)'],'Già compilate come ieri');
 await A(8.1); await spot('#dayBody [data-f="nome"]','Denominazione'); await type('#dayBody [data-f="nome"]','COLLAUDO PONTE');
 await A(9.6); await spot('#dayBody [data-recf="titolo"]','Titolo'); await tap('#dayBody [data-recf="titolo"] [data-recv]');
 await A(10.7); await spot('#dayClose','OK'); await A(11.1); await tap('#dayClose'); await A(12.3); await spot('#doneCount','Mancano solo gli orari'); await A(15.3); await quiet(); await wait(1500); await end(8);
 await CLOSE('dlgDone');
 await p.evaluate(t=>{ const d=S.days.find(x=>x.n===30); d.t=t[0].slice(); saveNow(); renderCal(); },TIMES);
 // ───── 9 · orario mancante ─────
 scene(9); await A(0.2); await spot('[data-day="24"]','Orario mancante'); await A(3.4); await spot('#selGo','Controlla'); await A(3.9); await tap('#selGo');
 await A(4.6); await spot('[data-tk="3"]','Aggiungi l’orario'); await A(4.9); await tap('[data-tk="3"]'); await A(5.4); await spot('.pk-sug button >> nth=2'); await A(5.7); await tap('.pk-sug button >> nth=2'); await A(6.2); await tap('#dayClose'); await quiet(); await end(9);
 // ───── 10 · scarica ─────
 scene(10); await A(1.2); await spot('#selBar','Mese completo'); await A(3.8); await tap('#selGo'); await A(5.1); await spot(['.sigline','#sigDate'],'Firma e data'); await A(7.0); await spot('#btnDl','Scarica Excel');
 await A(7.6); const dlp=p.waitForEvent('download',{timeout:20000}).catch(()=>null); await tap('#btnDl'); await wait(500); if(await p.evaluate(()=>$('dlgAsk').open)) await tap('#askOk'); await dlp; await quiet(); await end(10);
 // ───── 11 · chiusura ─────
 scene(11); await wait(700);
 const endT=Date.now()/1000; await cdp.send('Page.stopScreencast'); await b.close();
 const t00=frames[0].ts; const meta=frames.map((f,k)=>{ const fn=`f${String(k).padStart(5,'0')}.jpg`; fs.writeFileSync(OUT+fn,Buffer.from(f.data,'base64')); return {file:fn,ts:f.ts-t00}; });
 fs.writeFileSync(W+'frames5.json',JSON.stringify({frames:meta,marks:marks.map(m=>({i:m.i,t:m.t-t00})),end:endT-t00}));
 console.log('frame',frames.length,'durata',(endT-t00).toFixed(1),'s; scene',marks.map(m=>(m.t-t00).toFixed(1)).join(' '),'| errori JS:',errs.length?errs:'nessuno');
})();
