// Guida video v4: tutorial GUIDATO. Ogni frase evidenzia ciò di cui parla (riflettore + etichetta) e il tocco avviene
// solo quando la voce lo dice. I tempi delle frasi vengono da script4.json (misurati sull'audio).
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs=require('fs'); const W=process.cwd()+'/'; const OUT=W+'frames6/'; fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const DUR=fs.readFileSync(W+'vid_dur6.txt','utf8').trim().split('\n').map(Number);
const TIMES=JSON.parse(fs.readFileSync(W+'days_times.json','utf8')).filter(t=>t.some(Boolean));
const PAGE=process.argv[2]||'v14_full.html';
(async()=>{
 const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:700},deviceScaleFactor:2.2,isMobile:true,hasTouch:true,colorScheme:'light',acceptDownloads:true,userAgent:'Mozilla/5.0 (Linux; Android 15; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'});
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
 // interfacce finte del telefono (fotocamera, browser, Safari, Home) sopra l'app vera
 await p.evaluate(fs.readFileSync(W+'mock.js','utf8')); await p.evaluate(()=>__mk.show('mkHome')); await p.waitForTimeout(1200);
 await p.frameLocator('#__gate').locator('#f').evaluate(f=>{ f.addEventListener('submit',e=>{ e.preventDefault(); e.stopImmediatePropagation(); const m=document.getElementById('m'); m.className='wait'; m.textContent="Apro l'app…"; },true); });
 const cdp=await ctx.newCDPSession(p); const frames=[];
 cdp.on('Page.screencastFrame',async f=>{ frames.push({ts:f.metadata.timestamp,data:f.data}); try{ await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}); }catch(e){} });
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:860,maxHeight:1540,everyNthFrame:1});
 const marks=[]; const wait=ms=>p.waitForTimeout(ms); let T0=0;
 const scene=i=>{ marks.push({i,t:Date.now()/1000}); T0=Date.now(); };
 const A=async s=>{ const need=(s+0.35)*1000-(Date.now()-T0); if(need>0) await wait(need); };
 const end=async i=>{ await A(DUR[i]+0.6); };
const FR={'F:':'#__gate','G:':'#__gateA'};
 const isF=sel=>/^[FG]:/.test(sel);
 const L=sel=>isF(sel)?p.frameLocator(FR[sel.slice(0,2)]).locator(sel.slice(2)).first():p.locator(sel).first();
 const box=async sel=>{ const l=L(sel); const bb=await l.boundingBox({timeout:3000}).catch(()=>null); return bb; };
 const reveal=async sel=>{ if(isF(sel)) return; const sc=await p.locator(sel).first().evaluate(el=>{ const ac=()=>document.querySelector('dialog[open] .sheet-actions'); const cov=()=>{ const a=ac(); if(!a||!el.closest('dialog')) return false; return el.getBoundingClientRect().bottom>a.getBoundingClientRect().top-8; }; const hitOk=()=>{ const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2; const hit=(x>=0&&y>=0&&x<=innerWidth&&y<=innerHeight)?document.elementFromPoint(x,y):null; return !!(hit && el.contains(hit)); }; if(hitOk()&&!cov()) return 0; const inD=!!el.closest('dialog'); el.scrollIntoView({block:'center',behavior:inD?'instant':'smooth'}); if(inD && cov()){ const sb=el.closest('.sheet-body, .dlg'); if(sb){ sb.scrollTop+=el.getBoundingClientRect().bottom-ac().getBoundingClientRect().top+24; } } return inD?1:2; }).catch(()=>0); if(sc===2) await wait(600); else if(sc===1) await wait(150); };
 const spot=async(sels,label)=>{ const arr=[].concat(sels); let u=null, dlg=false; await reveal(arr[0]);
   for(const s of arr){ const l=L(s); const bb=await l.boundingBox({timeout:2500}).catch(()=>null); if(!bb) continue; if(!isF(s) && await l.evaluate(el=>!!el.closest('dialog[open]')).catch(()=>false)) dlg=true;
     u=u?{x:Math.min(u.x,bb.x),y:Math.min(u.y,bb.y),w:Math.max(u.x+u.w,bb.x+bb.width)-Math.min(u.x,bb.x),h:Math.max(u.y+u.h,bb.y+bb.height)-Math.min(u.y,bb.y)}:{x:bb.x,y:bb.y,w:bb.width,h:bb.height}; }
   if(!u){ console.log('spot: non trovo',arr.join('|')); return; } await p.evaluate(([r,l,d])=>window.__spot(r,l,d),[u,label||'',dlg]); };
 const unspot=()=>p.evaluate(()=>window.__unspot());
 const tap=async sel=>{
   await reveal(sel);
   const bb=await box(sel); if(!bb){ await p.screenshot({path:W+'rec6_fail.png'}); throw new Error('non trovo '+sel); }
   const x=bb.x+bb.width/2, y=bb.y+bb.height/2;
   await p.evaluate(([x,y])=>window.__dot(x,y),[x,y]); await wait(270);
   await p.evaluate(()=>window.__press(true)); await wait(130); await p.touchscreen.tap(x,y); await wait(90);
   await p.evaluate(()=>window.__press(false)); await wait(120); await p.evaluate(()=>{ window.__dotoff(); window.__unspot(); }); await wait(120); };
 const type=async(sel,txt)=>{ await tap(sel); await L(sel).fill(''); await L(sel).pressSequentially(txt,{delay:70}); await wait(200); };
 const quiet=async()=>{ await unspot(); };

  const CLOSE=id=>p.evaluate(i=>{ const d=document.getElementById(i); if(d&&d.open) d.close(); },id);
 const MK=id=>p.evaluate(i=>__mk.show(i),id); const MKon=(id,v)=>p.evaluate(([i,v])=>__mk.on(i,v),[id,v]);
 const pick=async sel=>{ const on=await L(sel).evaluate(e=>e.classList.contains('on')||e.getAttribute('aria-pressed')==='true').catch(()=>false); if(on){ await spot(sel); await wait(450); } else await tap(sel); };
 const OV=html=>p.evaluate(h=>{ let o=document.getElementById('__ov'); if(!o){ o=document.createElement('div'); o.id='__ov'; o.style.cssText='position:fixed;left:0;right:0;top:30px;bottom:0;z-index:99600;background:#fff;overflow:hidden;font:15px InterA,system-ui,sans-serif'; document.body.appendChild(o); } o.innerHTML=h; o.style.display='block'; },html);
 const OVoff=()=>p.evaluate(()=>{ const o=document.getElementById('__ov'); if(o) o.style.display='none'; });
 // ───── 0 · introduzione (schermata Home del telefono) ─────
 scene(0); await A(7.0); await quiet(); await end(0);
 // ───── 1 · il codice QR e il sito ─────
 scene(1); await MK('mkCam'); await A(0.5); await spot('#mkCam .mk_qr','Il codice QR'); await A(2.5); await spot('#mkCam .mk_vf','La fotocamera'); await A(4.8); await MKon('mkChip'); await A(5.2); await spot('#mkChip','Il collegamento al sito');
 await A(7.2); await tap('#mkChip'); await quiet(); await MK('mkBr'); marks.push({i:'cam_end',t:Date.now()/1000}); await A(8.5); await spot('.mkUrl','Il sito si apre qui'); await A(9.9); await quiet(); await end(1);
 // ───── 2 · installare (Android) ─────
 scene(2); await A(3.6); await spot('.mkUrl','Aprilo con Chrome'); await A(6.2); await spot('#mkDots','I tre puntini'); await A(7.2); await tap('#mkDots'); await p.evaluate(()=>{ __mk.on('mkMenu'); });
 await A(8.7); await spot('#mkInst','Installa app'); await A(10.4); await tap('#mkInst'); await p.evaluate(()=>{ __mk.on('mkMenu',false); __mk.on('mkScr'); __mk.on('mkDlg'); });
 await A(13.5); await spot('#mkDlgOk','Installa'); await A(14.3); await tap('#mkDlgOk'); await p.evaluate(()=>{ __mk.on('mkDlg',false); __mk.on('mkScr',false); __mk.show('mkHome'); });
 await wait(500); await MKon('mkIcon'); await wait(400); await MKon('mkToast'); await A(16.0); await spot('#mkIcon','Attendance'); await A(17.6); await quiet(); await end(2);
 // ───── 3 · installare (iPhone) ─────
 scene(3); await p.evaluate(()=>{ __mk.on('mkIcon',false); __mk.on('mkToast',false); __mk.show('mkIos'); }); await A(2.3); await spot('#mkShare','Condividi'); await A(3.2); await tap('#mkShare'); await p.evaluate(()=>{ __mk.on('mkScrI'); __mk.on('mkSheet'); });
 await A(4.7); await spot('#mkIosHome','Aggiungi alla schermata Home'); await A(5.6); await tap('#mkIosHome'); await p.evaluate(()=>{ __mk.on('mkSheet',false); __mk.on('mkScrI',false); __mk.on('mkIosAdd'); });
 await A(7.0); await spot('#mkIosOk','Aggiungi'); await A(7.7); await tap('#mkIosOk'); await p.evaluate(()=>{ __mk.on('mkIosAdd',false); __mk.show('mkHome'); }); await wait(500); await MKon('mkIcon'); await A(9.0); await quiet(); await end(3);
 // ───── 4 · apri l'app e inserisci il codice ─────
 scene(4); await A(0.4); await spot('#mkIcon','Attendance'); await A(1.4); await tap('#mkIcon'); await quiet(); await MK('mkSplash'); await wait(800); await MK('mkApp');
 await A(2.8); await spot('F:p','Codice d’accesso'); await A(4.9); await spot('F:#c','Te lo dà il collega'); await A(6.9); await tap('F:#c'); await p.frameLocator('#__gate').locator('#c').pressSequentially('••••••••',{delay:100});
 await A(8.2); await spot('F:#b','Apri'); await A(8.6); await tap('F:#b'); await A(9.4); await quiet(); await p.evaluate(()=>{ const m=document.getElementById('__mock'); m.style.transition='opacity .6s'; m.style.opacity=0; }); await wait(650); await p.evaluate(()=>__mk.hide()); await end(4);
 // ───── 5 · profilo: i tuoi dati ─────
 scene(5); await A(0.1); await spot('#st1','Profilo'); await A(1.5); await tap('#st1'); await A(2.9); await spot('#px_name','Il tuo nome'); await A(3.3); await tap('#px_name');
 await A(4.3); await spot('#pkBody','Scegli dall’elenco'); await A(5.2); await tap('#pkBody button:has-text("MARIO ROSSI")'); await A(6.3); await spot('#px_name','Dati solo tuoi'); await A(8.4); await quiet(); await end(5);
 // ───── 6 · commesse ─────
 scene(6); await A(0.1); await spot('#btnComList','Le mie commesse'); await A(4.3); await tap('#btnComList');
 await A(6.3); await spot('#px_c_luogo','Luogo'); await A(6.8); await tap('#px_c_luogo'); await spot('#pkBody .achip >> nth=4'); await A(7.4); await tap('#pkBody .achip >> nth=4');
 await A(8.0); await spot('#px_c_cant','Cantiere'); await A(8.4); await tap('#px_c_cant'); await spot('#pkBody .achip >> nth=2'); await A(9.0); await tap('#pkBody .achip >> nth=2');
 await A(9.5); await spot('#px_c_sist','Sistema'); await A(9.9); await tap('#px_c_sist'); await spot('#pkBody .achip >> nth=3'); await A(10.5); await tap('#pkBody .achip >> nth=3');
 await A(11.0); await spot('#btnComSave','Salva'); await A(11.6); await tap('#btnComSave'); await A(12.4); await quiet(); await end(6);
 await CLOSE('dlgCom');
 await p.evaluate(()=>{ remember('nome','COLLAUDO PONTE'); remember('nome','SERVICE NAVE'); remember('titolo','COLL-02'); remember('titolo','STW/HAT'); });
 // ───── 7 · calendario: più giorni insieme ─────
 scene(7); await A(0.1); await spot('#st3','Mese'); await A(1.9); await tap('#st3'); await A(2.8); await spot('.calcard','Il calendario');
 await A(3.3); await spot(['#cPrev','#cNext'],'Scegli il mese'); await A(4.4); await tap('#cPrev'); await A(5.2); await tap('#cNext'); await quiet();
 await A(6.2); for(const d of [2,3,4,5,6]){ await tap(`[data-day="${d-1}"]`); }
 await A(9.3); await spot('#selBar','5 giorni scelti'); await A(10.0); await tap('#selGo');
 await A(11.0); await spot(['#actChips','#comChips'],'Attività e commessa'); await A(11.6); await pick('#actChips [data-bact="ASSISTENZA TECNICA"]'); await A(12.2); await pick('#comChips .achip >> nth=0');
 await A(13.3); await spot('#q_nome','Denominazione'); await type('#q_nome','SERVICE NAVE'); await A(14.4); await spot('#q_titolo','Titolo attività'); await tap('#recTitolo [data-recv] >> nth=0');
 await A(15.9); await spot(['#selTitle','#selSub'],'Tutti i giorni scelti insieme');
 await A(19.6); await spot('#addTravel','Viaggio o navigazione'); await A(21.6); await tap('#addTravel'); await A(22.5); await spot('#wChips','Scegli il tipo'); await tap('#wChips [data-bw="NAVIGAZIONE"]'); if(!(await p.evaluate(()=>document.getElementById('q_w').value))) await tap('#wChips [data-bw="NAVIGAZIONE"]');
 await A(23.2); await spot('#hBtn','Le ore'); await tap('#hBtn'); await spot('#pkBody [data-v="3"]'); await A(24.1); await tap('#pkBody [data-v="3"]');
 await A(25.0); await spot('#btnSelApply','Applica'); await A(25.4); await tap('#btnSelApply'); await A(26.2); await quiet(); await end(7);
 await p.evaluate(()=>{ S.days.forEach(d=>{ d.w=''; d.y=''; d.z=''; }); saveNow(); renderCal(); });
 // ───── 8 · assenze ─────
 scene(8); await A(0.2); await spot(['[data-day="11"]','[data-day="12"]'],'Ferie, malattia…'); await A(3.5); await tap('[data-day="11"]'); await tap('[data-day="12"]');
 await A(4.9); await spot('#selGo','Modifica'); await A(5.2); await tap('#selGo'); await A(5.9); await spot('[data-bact="FERIE"]','L’assenza'); await A(6.4); await spot('#btnSelApply','Applica'); await A(6.7); await tap('#btnSelApply'); await quiet(); await end(8);
 // giorni già compilati nelle sere precedenti (i giorni che gli screenshot coprono); il 26 senza denominazione = giallo
 await p.evaluate(()=>{ const c=S.commesse[0]; const keep=[2,3,4,5,6,12,13,30]; S.days.forEach(x=>{ const g=new Date(2026,10,x.n).getDay(); const wk=g>0&&g<6; if(wk&&!keep.includes(x.n)){ x.act='ASSISTENZA TECNICA'; x.com=c.id; x.nome=(x.n===26?'':'SERVICE NAVE'); x.titolo='STW/HAT'; } if(!wk){ x.act='';x.com='';x.nome='';x.titolo='';x.t=['','','','','','']; } }); saveNow(); renderCal(); });
 // ───── 9 · gli orari con gli screenshot ─────
 scene(9); await A(0.2); await spot('.calcard','Gli orari: dopo'); await A(2.0); await quiet();
 const IMG=[0,1,2,3,4].map(i=>`bench/img_nov/A_app_chiaro_${i}.png`);
 await A(2.3); await OV(`<img src="${IMG[0]}" style="width:100%;display:block"><div style="position:absolute;left:14px;top:12px;background:#1d45d4;color:#fff;font-weight:700;padding:7px 13px;border-radius:12px">App delle timbrature</div>`);
 await A(6.2); await OVoff();
 await A(6.5); await spot('#drop1 .fakebtn','Carica'); await A(6.9); await tap('#drop1 .fakebtn');
 await OV(`<div style="padding:16px 16px 8px;font-weight:700;font-size:18px">Galleria · 5 elementi</div><div id="gal" style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px">${IMG.map((s,i)=>`<div style="position:relative;height:190px;overflow:hidden;background:#eee"><img src="${s}" style="width:100%;display:block"><b id="tk${i}" style="position:absolute;right:6px;top:6px;width:24px;height:24px;border-radius:50%;background:#1d45d4;color:#fff;text-align:center;line-height:24px;opacity:0;transition:.25s">✓</b></div>`).join('')}</div><div style="position:absolute;left:16px;right:16px;bottom:18px;background:#1d45d4;color:#fff;font-weight:700;text-align:center;padding:14px;border-radius:14px">Fatto</div>`);
 for(let i=0;i<5;i++){ await wait(330); await p.evaluate(i=>document.getElementById('tk'+i).style.opacity=1,i); }
 await A(8.4); await OVoff(); await p.setInputFiles('#file1',IMG.map(f=>W+f));
 await A(10.9); await spot('#drop1','Gli orari vengono letti');
 await p.waitForFunction(()=>/letti|letto|Non ho trovato|Errore/.test(document.getElementById('parseMsg').textContent),null,{timeout:120000}); await p.evaluate(()=>{ S.sel=new Set(); SELTOUCH=false; renderCal(); window.scrollTo({top:0,behavior:'smooth'}); });
 await A(14.2); await spot('[data-day="1"]','Verde: a posto'); await A(16.1); await spot('[data-day="25"]','Giallo: da completare'); await A(17.8); await spot('[data-day="24"]','Rosso: da controllare'); await A(19.4); await quiet(); await end(9);
 await p.evaluate(()=>{ const d=S.days.find(x=>x.n===26); d.nome='SERVICE NAVE'; saveNow(); renderCal(); });
 // ───── 10 · la giornata di oggi, ogni sera ─────
 scene(10); await A(0.3); await spot('#todayCard','Ogni sera'); await A(3.5); await tap('#todayCard');
 await A(5.2); await spot(['#dayBody .dsec:nth-of-type(1)','#dayBody .dsec:nth-of-type(2)'],'Già compilate come ieri');
 await A(8.1); await spot('#dayBody [data-f="nome"]','Denominazione'); await type('#dayBody [data-f="nome"]','COLLAUDO PONTE');
 await A(9.6); await spot('#dayBody [data-recf="titolo"]','Titolo'); await tap('#dayBody [data-recf="titolo"] [data-recv]');
 await A(10.7); await spot('#dayClose','OK'); await A(11.1); await tap('#dayClose'); await A(12.3); await spot('#doneCount','Mancano solo gli orari'); await A(15.3); await quiet(); await wait(1500); await end(10);
 await CLOSE('dlgDone');
 { const t=JSON.parse(fs.readFileSync(W+'days_times.json','utf8')).filter(t=>t.some(Boolean)); await p.evaluate(t=>{ const d=S.days.find(x=>x.n===30); d.t=t[0].slice(); saveNow(); renderCal(); },t); }
 // ───── 11 · orario mancante ─────
 scene(11); await A(0.2); await spot('[data-day="24"]','Orario mancante'); await A(3.4); await spot('#selGo','Controlla'); await A(3.9); await tap('#selGo'); 
 await A(4.6); await spot('[data-tk="3"]','Aggiungi l’orario'); await A(4.9); await tap('[data-tk="3"]'); await A(5.4); await spot('.pk-sug button >> nth=2'); await A(5.7); await tap('.pk-sug button >> nth=2'); await A(6.2); await tap('#dayClose'); await quiet(); await end(11);
 // ───── 12 · scarica ─────
 scene(12); await A(1.2); await spot('#selBar','Mese completo'); await A(3.8); await tap('#selGo'); await A(5.1); await spot(['.sigline','#sigDate'],'Firma e data'); await A(7.0); await spot('#btnDl','Scarica Excel');
 await A(7.6); const dlp=p.waitForEvent('download',{timeout:20000}).catch(()=>null); await tap('#btnDl'); await wait(500); if(await p.evaluate(()=>$('dlgAsk').open)) await tap('#askOk'); await dlp; await quiet(); await end(12);
 // ───── 13 · chiusura ─────
 scene(13); await wait(700);
 const endT=Date.now()/1000; await cdp.send('Page.stopScreencast'); await b.close();
 const t00=frames[0].ts; const meta=frames.map((f,k)=>{ const fn=`f${String(k).padStart(5,'0')}.jpg`; fs.writeFileSync(OUT+fn,Buffer.from(f.data,'base64')); return {file:fn,ts:f.ts-t00}; });
 fs.writeFileSync(W+'frames6.json',JSON.stringify({frames:meta,marks:marks.map(m=>({i:m.i,t:m.t-t00})),end:endT-t00}));
 console.log('frame',frames.length,'durata',(endT-t00).toFixed(1),'s; scene',marks.map(m=>m.i+'@'+(m.t-t00).toFixed(1)).join(' '),'| errori JS:',errs.length?errs:'nessuno');
})();
