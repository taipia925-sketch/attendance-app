// Dal foglio del widget: modifica/eliminazione dello storico (denominazione, titolo) e delle commesse.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const ok=(c,m)=>{ console.log((c?'ok: ':'FAIL: ')+m); if(!c) process.exitCode=1; };
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:800},isMobile:true,hasTouch:true}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ if(!localStorage.getItem('x')){ localStorage.clear(); localStorage.setItem('x','1'); localStorage.setItem('att_help_seen','1'); localStorage.setItem('att_name','MARIO ROSSI'); }
   window.__w=[]; window.__pend='[]'; window.AttAndroid={ widget:j=>window.__w.push(j), takePending:()=>{ const v=window.__pend; window.__pend='[]'; return v; }, pinWidget(){}, finish(){}, save(){} }; });
 await p.goto('http://127.0.0.1:8772/'+(process.argv[2]||'full.html')); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ NAMES.push('MARIO ROSSI'); fillSelect($('name'),NAMES,'MARIO ROSSI','—'); $('name').dispatchEvent(new Event('change',{bubbles:true}));
   S.commesse=[{id:'c1',nome:'',titolo:'',luogo:'ITALIA',cant:'GENOVA',sist:'30',conf:''},{id:'c2',nome:'',titolo:'',luogo:'EUROPA',cant:'DOHA',sist:'127',conf:''}]; saveCommesse();
   const t=new Date(); setMonth(t.getFullYear(),t.getMonth()+1); goStep(3); fullRender();
   S.days[todayIdx()].titolo='VECCHIO T'; S.days[todayIdx()].com='c2'; remember('titolo','STW/HAT'); remember('nome','SERVICE NAVE'); saveNow(); });
 const send=async arr=>{ await p.evaluate(a=>{ window.__pend=JSON.stringify(a.map(o=>Object.assign({who:'MARIO ROSSI'},o))); document.dispatchEvent(new Event('visibilitychange')); },arr); await p.waitForTimeout(600); };
 const pub=()=>p.evaluate(()=>JSON.parse(window.__w[window.__w.length-1]));
 let w=await pub(); ok(w.recTitolo.includes('VECCHIO T')&&w.recTitolo.includes('STW/HAT'),'prima: lo storico dei titoli ha i due valori (anche quello preso da un giorno)');
 // 1 · eliminare dallo storico: sparisce anche se è scritto in un giorno
 await send([{type:'rec',field:'titolo',old:'VECCHIO T',new:''}]); w=await pub(); ok(!w.recTitolo.includes('VECCHIO T')&&w.recTitolo.includes('STW/HAT'),'eliminato dallo storico (non torna dal giorno)');
 ok(await p.evaluate(()=>S.days[todayIdx()].titolo)==='VECCHIO T','il dato del giorno non viene toccato');
 // 2 · rinominare
 await send([{type:'rec',field:'nome',old:'SERVICE NAVE',new:'SERVICE NAVE 2'}]); w=await pub(); ok(w.recNome.includes('SERVICE NAVE 2')&&!w.recNome.includes('SERVICE NAVE'),'rinominato nello storico');
 // 3 · riscrivendolo a mano torna nello storico
 await p.evaluate(()=>{ remember('titolo','VECCHIO T'); saveNow(); }); w=await pub(); ok(w.recTitolo.includes('VECCHIO T'),'riscritto di proposito: torna nello storico');
 // 4 · modificare una commessa
 await send([{type:'comedit',id:'c2',fields:{luogo:'MONDO',cant:'SINGAPORE',sist:'30',conf:'Top'}}]); w=await pub();
 let c=w.coms.find(x=>x.id==='c2'); ok(c&&c.cant==='SINGAPORE'&&c.luogo==='MONDO'&&c.conf==='Top','commessa modificata, il widget riceve i nuovi dati');
 ok(await p.evaluate(()=>S.days[todayIdx()].com)==='c2','i giorni che la usano restano collegati');
 // 5 · eliminare una commessa: i giorni che la usano restano senza commessa
 await send([{type:'comdel',id:'c2'}]); w=await pub(); ok(!w.coms.some(x=>x.id==='c2')&&w.coms.length===1,'commessa eliminata');
 ok(await p.evaluate(()=>S.days[todayIdx()].com)==='','il giorno che la usava resta senza commessa');
 // 6 · ordine: crea una commessa del widget, la modifica, poi la elimina (tutto nello stesso invio)
 await send([{type:'com',newCom:{id:'wzz1',luogo:'ITALIA',cant:'ROMA',sist:'20',conf:''}},{type:'comedit',id:'wzz1',fields:{luogo:'ITALIA',cant:'PISA',sist:'20',conf:''}}]); w=await pub();
 ok(w.coms.some(x=>x.id==='wzz1'&&x.cant==='PISA'),'creata e subito modificata nello stesso invio');
 await send([{type:'comdel',id:'wzz1'}]); w=await pub(); ok(!w.coms.some(x=>x.id==='wzz1'),'poi eliminata');
 ok(errs.length===0,'nessun errore JS '+errs.join('|')); await b.close(); })();
