// Commesse create dal widget: voce {type:"com", newCom:{id,luogo,cant,sist,conf}} + giornata che la usa.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const ok=(c,m)=>{ console.log((c?'ok: ':'FAIL: ')+m); if(!c) process.exitCode=1; };
const PAGE=process.argv[2]||'full.html';
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:800},isMobile:true,hasTouch:true}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ if(!localStorage.getItem('x')){ localStorage.clear(); localStorage.setItem('x','1'); localStorage.setItem('att_help_seen','1'); localStorage.setItem('att_name','MARIO ROSSI'); }
   window.__w=[]; window.__pend='[]'; window.AttAndroid={ widget:j=>window.__w.push(j), takePending:()=>{ const v=window.__pend; window.__pend='[]'; return v; }, pinWidget(){}, finish(){}, save(){} }; });
 await p.goto('http://127.0.0.1:8772/'+PAGE); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ NAMES.push('MARIO ROSSI'); fillSelect($('name'),NAMES,'MARIO ROSSI','—'); $('name').dispatchEvent(new Event('change',{bubbles:true})); S.commesse=[{id:'c1',nome:'',titolo:'',luogo:'ITALIA',cant:'GENOVA',sist:'30',conf:''}]; saveCommesse(); const t=new Date(); setMonth(t.getFullYear(),t.getMonth()+1); goStep(3); fullRender(); });
 const today=()=>p.evaluate(()=>{ const t=new Date(); return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`; });
 const put=async arr=>{ const d=await today(); await p.evaluate(([arr,d])=>{ window.__pend=JSON.stringify(arr.map(o=>Object.assign({who:'MARIO ROSSI'},o.type?{}:{date:d},o))); document.dispatchEvent(new Event('visibilitychange')); },[arr,d]); await p.waitForTimeout(600); };
 const day=()=>p.evaluate(()=>{ const d=S.days[todayIdx()]; return {act:d.act,com:d.com,nome:d.nome}; });
 await p.evaluate(()=>saveNow()); await p.waitForTimeout(300);
 // 1 · lo stato pubblicato porta le liste e i campi delle commesse
 let wj=await p.evaluate(()=>JSON.parse(window.__w[window.__w.length-1]));
 ok(wj.lists&&wj.lists.cant.includes('GENOVA')&&wj.lists.luoghi.length>3&&wj.lists.sist.includes('30'),'l\'app pubblica gli elenchi luogo, cantiere, sistema');
 ok(wj.coms[0].cant==='GENOVA'&&wj.coms[0].luogo==='ITALIA'&&wj.coms[0].sist==='30','le commesse pubblicate hanno luogo, cantiere, sistema');
 // 2 · commessa nuova + giornata che la usa (nello stesso invio)
 await put([{type:'com',newCom:{id:'wabc1',luogo:'EUROPA',cant:'DOHA',sist:'127',conf:'Top'}},{act:'ASSISTENZA TECNICA',com:'wabc1',nome:'X1'}]);
 let n=await p.evaluate(()=>S.commesse.map(c=>c.id+':'+c.cant+':'+c.conf)); ok(n.length===2&&n[1]==='wabc1:DOHA:Top','la commessa nuova è stata creata con lo stesso id');
 let d=await day(); ok(d.com==='wabc1'&&d.nome==='X1','la giornata usa la commessa nuova');
 wj=await p.evaluate(()=>JSON.parse(window.__w[window.__w.length-1])); ok(wj.coms.some(c=>c.id==='wabc1'&&c.label.includes('DOHA')),'la nuova commessa viene pubblicata di nuovo al widget');
 // 3 · commessa uguale a una esistente: si riusa, e la giornata (anche in un invio successivo) punta a quella esistente
 await put([{type:'com',newCom:{id:'wdup9',luogo:'ITALIA',cant:'GENOVA',sist:'30',conf:''}}]);
 ok(await p.evaluate(()=>S.commesse.length)===2,'una commessa uguale non viene duplicata');
 await put([{edit:true,act:'ASSISTENZA TECNICA',com:'wdup9',nome:'X2'}]); d=await day(); ok(d.com==='c1','l\'alias manda la giornata alla commessa esistente');
 // 4 · id sconosciuto: nessun id inesistente nella giornata
 await put([{edit:true,act:'ASSISTENZA TECNICA',com:'wnope',nome:'X3'}]); d=await day(); ok(d.com==='','commessa sconosciuta: resta vuota');
 ok(errs.length===0,'nessun errore JS '+errs.join('|')); await b.close(); })();
