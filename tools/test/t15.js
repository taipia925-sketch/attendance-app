// Modifica dal widget di una giornata già inserita: l'app pubblica i dettagli di oggi e accetta una voce «edit».
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const ok=(c,m)=>{ console.log((c?'ok: ':'FAIL: ')+m); if(!c) process.exitCode=1; };
const PAGE=process.argv[2]||'v15_full.html';
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:800},isMobile:true,hasTouch:true}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ if(!localStorage.getItem('x')){ localStorage.clear(); localStorage.setItem('x','1'); localStorage.setItem('att_help_seen','1'); localStorage.setItem('att_name','MARIO ROSSI'); }
   window.__w=[]; window.__pend='[]'; window.AttAndroid={ widget:j=>window.__w.push(j), takePending:()=>{ const v=window.__pend; window.__pend='[]'; return v; }, pinWidget(){}, finish(){}, save(){} }; });
 await p.goto('http://127.0.0.1:8771/'+PAGE); await p.waitForTimeout(1200);
 await p.evaluate(()=>{ NAMES.push('MARIO ROSSI'); fillSelect($('name'),NAMES,'MARIO ROSSI','—'); $('name').dispatchEvent(new Event('change',{bubbles:true})); S.commesse=[{id:'c1',nome:'',titolo:'',luogo:'ITALIA',cant:'GENOVA',sist:'30',conf:''}]; saveCommesse(); const t=new Date(); setMonth(t.getFullYear(),t.getMonth()+1); goStep(3); fullRender(); });
 const today=()=>p.evaluate(()=>{ const t=new Date(); return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`; });
 const put=async o=>{ const d=await today(); await p.evaluate(([o,d])=>{ window.__pend=JSON.stringify([Object.assign({who:'MARIO ROSSI',date:d},o)]); document.dispatchEvent(new Event('visibilitychange')); },[o,d]); await p.waitForTimeout(500); };
 const day=()=>p.evaluate(()=>{ const d=S.days[todayIdx()]; return {act:d.act,com:d.com,nome:d.nome,titolo:d.titolo,w:d.w,y:d.y,z:d.z,note:d.note}; });
 // 1 · inserimento dal widget, poi l'app pubblica i dettagli di oggi
 await put({act:'ASSISTENZA TECNICA',com:'c1',nome:'PRIMA',titolo:'T1',w:'NAVIGAZIONE',z:'3',note:'n1'});
 let d=await day(); ok(d.nome==='PRIMA'&&d.z==='3','importata la giornata dal widget');
 let wj=await p.evaluate(()=>JSON.parse(window.__w[window.__w.length-1])); ok(wj.done===true&&wj.today&&wj.today.nome==='PRIMA'&&wj.today.z==='3'&&wj.today.note==='n1','l\'app pubblica i dettagli di oggi (today)');
 // 2 · una voce normale NON sovrascrive un giorno già compilato
 await put({act:'ASSISTENZA TECNICA',com:'c1',nome:'ALTRO',titolo:'T9'}); d=await day(); ok(d.nome==='PRIMA','senza «edit» il giorno compilato non cambia');
 // 3 · una voce «edit» sostituisce tutto, anche i campi svuotati
 await put({edit:true,act:'ASSISTENZA TECNICA',com:'c1',nome:'DOPO',titolo:'',w:'',y:'',z:'',note:''}); d=await day();
 ok(d.nome==='DOPO'&&d.titolo===''&&d.w===''&&d.z===''&&d.note==='','«edit» sostituisce nome e svuota viaggio/navigazione/note');
 // 4 · edit verso una giornata senza commessa (non-execution)
 await put({edit:true,act:'NON-EXECUTION',com:'',nome:'',titolo:'',w:'',y:'',z:'',note:''}); d=await day(); ok(d.act==='NON-EXECUTION'&&d.com===''&&d.nome==='','da lavoro a non-execution');
 wj=await p.evaluate(()=>JSON.parse(window.__w[window.__w.length-1])); ok(wj.done===true&&wj.today&&wj.today.act==='NON-EXECUTION','il widget riceve la giornata aggiornata');
 ok(errs.length===0,'nessun errore JS '+errs.join('|')); await b.close(); })();
