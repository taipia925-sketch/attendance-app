const { chromium } = require('/opt/node-tools/node_modules/playwright');
const W=process.cwd()+'/'; const ok=(c,m)=>{ console.log((c?'ok: ':'FAIL: ')+m); if(!c) process.exitCode=1; };
const PAGE=process.argv[2]||'v14_full.html';
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:800},deviceScaleFactor:2,isMobile:true,hasTouch:true}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ if(!localStorage.getItem('x')){ localStorage.clear(); localStorage.setItem('x','1'); localStorage.setItem('att_help_seen','1'); localStorage.setItem('att_name','MARIO ROSSI');
   window.__w=[]; window.__pend='[]'; window.__fin=0;
   window.AttAndroid={ widget:j=>window.__w.push(j), takePending:()=>{ const v=window.__pend; window.__pend='[]'; return v; }, pinWidget(){}, finish(){ window.__fin++; }, save(){} }; }
   else { window.AttAndroid={ widget:j=>window.__w.push(j), takePending:()=>{ const v=window.__pend||'[]'; window.__pend='[]'; return v; }, pinWidget(){}, finish(){ window.__fin=(window.__fin||0)+1; }, save(){} }; window.__w=window.__w||[]; } });
 await p.goto('http://127.0.0.1:8771/'+PAGE); await p.waitForTimeout(1200);
 await p.evaluate(()=>{ NAMES.push('MARIO ROSSI'); fillSelect($('name'),NAMES,'MARIO ROSSI','—'); $('name').dispatchEvent(new Event('change',{bubbles:true})); S.commesse=[{id:'c1',nome:'',titolo:'',luogo:'ITALIA',cant:'TARANTO',sist:'',conf:''}]; saveCommesse(); renderQuickLists(); const t=new Date(); setMonth(t.getFullYear(),t.getMonth()+1); goStep(3); });
 await p.waitForTimeout(500);
 ok(await p.isVisible('#todayCard'),'scheda «Oggi» visibile nel mese corrente'); ok(/Compila/.test(await p.textContent('#tcBtn')),'dice «Compila»');
 await p.screenshot({path:W+'t14_1_oggi.png'});
 // 1 · apro, controllo, compilo
 await p.tap('#todayCard'); await p.waitForTimeout(500);
 ok(await p.evaluate(()=>$('dlgDay').open&&TODAYMODE),'si apre il foglio «Oggi»'); ok(await p.locator('#dayBody .tl').count()===0,'senza righe degli orari'); ok(/Oggi/.test(await p.textContent('#dayTitle')),'titolo «Oggi · …»');
 ok(await p.evaluate(()=>S.days[todayIdx()].act==='ASSISTENZA TECNICA'&&S.days[todayIdx()].com==='c1'),'già proposta attività e commessa');
 await p.tap('#dayClose'); await p.waitForTimeout(300); ok(/denominazione/i.test(await p.textContent('#dayMsg')),'senza denominazione non si può confermare');
 await p.fill('#dayBody [data-f="nome"]','SERVICE NAVE'); await p.fill('#dayBody [data-f="titolo"]','STW/HAT'); await p.waitForTimeout(200); await p.screenshot({path:W+'t14_2_foglio.png'});
 await p.tap('#dayClose'); await p.waitForTimeout(600); ok(await p.evaluate(()=>$('dlgDone').open),'conferma «Giornata inserita»'); await p.screenshot({path:W+'t14_3_ok.png'});
 ok(await p.evaluate(()=>{ const d=S.days[todayIdx()]; return d.nome==='SERVICE NAVE'&&d.titolo==='STW/HAT'&&d.act==='ASSISTENZA TECNICA'&&!d.t.some(Boolean); }),'salvato, senza orari');
 await p.tap('#doneClose'); await p.waitForTimeout(300); ok(/Modifica/.test(await p.textContent('#tcBtn'))&&await p.evaluate(()=>$('todayCard').classList.contains('done')),'la scheda diventa verde «Modifica»');
 const wj=await p.evaluate(()=>window.__w.map(x=>JSON.parse(x)).pop()); console.log('widget:',JSON.stringify(wj)); ok(wj&&wj.done===true&&/SERVICE NAVE/.test(wj.summary),'il widget riceve «oggi fatto»');
 // 2 · annullando non resta nulla
 await p.evaluate(()=>{ const i=todayIdx()-1; if(i>=0){ S.days[i]=newDay(S.days[i].n); } Object.assign(S.days[todayIdx()],{act:'',com:'',nome:'',titolo:''}); saveNow(); renderCal(); });
 await p.evaluate(()=>{ const i=todayIdx(); const j=Math.max(0,i-2); S.days[j].act='ASSISTENZA TECNICA'; S.days[j].com='c1'; S.days[j].nome='PROVA X'; S.days[j].titolo='T1'; saveNow(); renderCal(); });
 await p.tap('#todayCard'); await p.waitForTimeout(400); ok(await p.evaluate(()=>/Precompilato come il giorno/.test($('dayMsg').textContent)),'precompilato come l\'ultimo giorno compilato'); ok(await p.evaluate(()=>S.days[todayIdx()].nome==='PROVA X'),'denominazione ripresa');
 await p.evaluate(()=>$('dlgDay').close()); await p.waitForTimeout(300); ok(await p.evaluate(()=>S.days[todayIdx()].act===''),'chiudendo senza OK non cambia nulla');
 // 3 · pending dal widget
 await p.evaluate(()=>{ const t=new Date(); const d=`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`; window.__pend=JSON.stringify([{who:'MARIO ROSSI',date:d,act:'ASSISTENZA TECNICA',com:'c1',nome:'DAL WIDGET',titolo:'T9'}]); importPending(); });
 await p.waitForTimeout(400); ok(await p.evaluate(()=>S.days[todayIdx()].nome==='DAL WIDGET'),'giornata inserita dal widget importata'); await p.evaluate(()=>{ Object.assign(S.days[todayIdx()],{act:'',com:'',nome:'',titolo:''}); saveNow(); renderCal(); });
 // 4 · avvio dal widget: chiude l'app dopo l'OK
 await p.evaluate(()=>window.attToday('w')); await p.waitForTimeout(500); await p.fill('#dayBody [data-f="nome"]','X1'); await p.tap('#dayClose'); await p.waitForTimeout(2600); ok(await p.evaluate(()=>window.__fin)>=1,'dal widget: dopo l\'OK l\'app si chiude da sola');
 ok(errs.length===0,'nessun errore JS '+errs.join('|')); await b.close(); })();
