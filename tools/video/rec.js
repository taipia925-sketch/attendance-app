// Registra la schermata dell'app (scorrimento dei frame via CDP) con una sceneggiatura, e salva i tempi.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs=require('fs'); const W=process.cwd()+'/'; const OUT=W+'frames/'; fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const DUR=fs.readFileSync(W+'vid_dur.txt','utf8').trim().split('\n').map(Number);   // durata audio di ogni scena
const TIMES=JSON.parse(fs.readFileSync(W+'days_times.json','utf8'));
const PAGE=process.argv[2]||'v13_full.html';
(async()=>{
 const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:790},deviceScaleFactor:2,isMobile:true,hasTouch:true,colorScheme:'light',acceptDownloads:true}); const p=await ctx.newPage();
 await p.addInitScript(()=>{ localStorage.clear(); localStorage.setItem('att_month',JSON.stringify([2026,10])); localStorage.setItem('att_help_seen','1'); localStorage.setItem('att_name','MARIO ROSSI'); });
 await p.goto('http://127.0.0.1:8771/'+PAGE); await p.waitForTimeout(900);
 await p.evaluate(()=>{ NAMES.push('MARIO ROSSI'); fillSelect($('name'),NAMES,'MARIO ROSSI','—'); $('name').dispatchEvent(new Event('change',{bubbles:true}));
   S.commesse=[{id:'c1',nome:'',titolo:'',luogo:'ITALIA',cant:'TARANTO',sist:'',conf:''}]; saveCommesse(); renderQuickLists(); goStep(3);
   const st=document.createElement('style'); st.textContent='html{padding-top:30px}.toast{display:none!important} #__tap{position:fixed;z-index:99999;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;border:3px solid #1d45d4;background:rgba(29,69,212,.22);pointer-events:none;opacity:0;transition:left .38s cubic-bezier(.3,.7,.2,1),top .38s cubic-bezier(.3,.7,.2,1),opacity .2s,transform .18s} #__tap.on{opacity:1} #__tap.press{transform:scale(.7);background:rgba(29,69,212,.45)}'; document.head.appendChild(st);
   const d=document.createElement('div'); d.id='__tap'; document.body.appendChild(d); });
 const cdp=await ctx.newCDPSession(p); const frames=[];
 cdp.on('Page.screencastFrame',async f=>{ frames.push({ts:f.metadata.timestamp,data:f.data}); try{ await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}); }catch(e){} });
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:780,maxHeight:1580,everyNthFrame:1});
 const marks=[]; const wait=ms=>p.waitForTimeout(ms);
 const mark=i=>marks.push({i,t:Date.now()/1000});
 const tap=async sel=>{ const bb=await p.locator(sel).first().boundingBox(); const x=bb.x+bb.width/2, y=bb.y+bb.height/2;
   await p.evaluate(([x,y])=>{ const d=document.getElementById('__tap'); d.style.left=x+'px'; d.style.top=y+'px'; d.classList.add('on'); },[x,y]); await wait(430);
   await p.evaluate(()=>document.getElementById('__tap').classList.add('press')); await wait(260); await p.touchscreen.tap(x,y); await wait(220);
   await p.evaluate(()=>{ const d=document.getElementById('__tap'); d.classList.remove('press'); setTimeout(()=>d.classList.remove('on'),200); }); await wait(250); };
 const type=async(sel,txt)=>{ await tap(sel); await p.locator(sel).first().pressSequentially(txt,{delay:55}); await wait(250); };
 const sceneEnd=async(i,t0)=>{ const el=(Date.now()-t0)/1000; const need=DUR[i]+0.7-el; if(need>0) await wait(need*1000); };
 // 1 · introduzione: mese vuoto
 let t0=Date.now(); mark(0); await wait(600); await sceneEnd(0,t0);
 // 2 · carico gli screenshot
 t0=Date.now(); mark(1); await wait(700); await tap('#drop1 .fakebtn');
 await p.evaluate(t=>{ t.forEach((x,i)=>{ if(S.days[i]) S.days[i].t=x.slice(); }); SELTOUCH=false; ANIMPOP=2; fullRender(); saveWork(); autoSel(); },TIMES); await wait(900); await sceneEnd(1,t0);
 // 3 · giorni già selezionati → Modifica
 t0=Date.now(); mark(2); await wait(2600); await tap('#selGo'); await wait(500); await sceneEnd(2,t0);
 // 4 · attività, commessa, denominazione, titolo, applica
 t0=Date.now(); mark(3); await wait(500); await wait(900); await type('#q_nome','SERVICE NAVE'); await type('#q_titolo','STW/HAT'); await wait(300); await tap('#btnSelApply'); await wait(900); await sceneEnd(3,t0);
 // 5 · ferie: scelgo i giorni da completare
 t0=Date.now(); mark(4); await wait(300); await tap('#btnMore'); await wait(300); await tap('[data-mp="todo"]'); await wait(500); await tap('#selGo'); await wait(600); await tap('#btnSelApply'); await wait(900); await sceneEnd(4,t0);
 // 6 · orario mancante
 t0=Date.now(); mark(5);
 await p.evaluate(()=>{ S.days[11].t=['08:30','12:30','13:30','','','']; fullRender(); saveWork(); S.sel=new Set(); renderCal(); }); await wait(1100);
 await tap('#selGo'); await wait(500); await tap('[data-tk="3"]'); await wait(500); await tap('.pk-sug button >> nth=2'); await wait(600); await tap('#dayClose'); await wait(600); await sceneEnd(5,t0);
 // 7 · mese completo → scarico
 t0=Date.now(); mark(6); await wait(700); await tap('#selGo'); await wait(1500);
 const dlp=p.waitForEvent('download',{timeout:20000}).catch(()=>null); await tap('#btnDl'); await wait(700); if(await p.evaluate(()=>$('dlgAsk').open)) await tap('#askOk'); await dlp; await wait(900); await sceneEnd(6,t0);
 // 8 · chiusura (QR a tutto schermo, montato dopo)
 mark(7); await wait(300);
 const endT=Date.now()/1000; await cdp.send('Page.stopScreencast'); await b.close();
 const t00=frames[0].ts; const meta=frames.map((f,k)=>{ const fn=`f${String(k).padStart(5,'0')}.jpg`; fs.writeFileSync(OUT+fn,Buffer.from(f.data,'base64')); return {file:fn,ts:f.ts-t00}; });
 fs.writeFileSync(W+'frames.json',JSON.stringify({frames:meta,marks:marks.map(m=>({i:m.i,t:m.t-t00})),end:endT-t00,first:t00}));
 console.log('frame',frames.length,'durata',(endT-t00).toFixed(1),'s; scene',marks.map(m=>(m.t-t00).toFixed(1)).join(' '));
})();
