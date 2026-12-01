// Interfacce "finte" del telefono per la parte da zero: fotocamera col QR, browser Android, Safari, schermata Home.
(function(){
 const css=`
 #__mock{position:fixed;left:0;right:0;top:30px;bottom:0;z-index:99500;overflow:hidden;font:15px/1.35 InterA,system-ui,sans-serif;color:#17181c;background:#fff}
 #__mock .mk_L{position:absolute;inset:0;display:none;overflow:hidden}
 #__mock .mk_L.mk_on{display:block}
 /* fotocamera */
 #mkCam{background:radial-gradient(ellipse at 50% 38%,#4a505c 0%,#23262d 62%,#14161a 100%)}
 #mkCam .mk_vf{position:absolute;left:50%;top:40%;width:250px;height:250px;margin:-125px 0 0 -125px}
 #mkCam .mk_vf i{position:absolute;width:34px;height:34px;border:4px solid rgba(255,255,255,.9)}
 #mkCam .mk_vf i:nth-child(1){left:0;top:0;border-right:0;border-bottom:0;border-radius:14px 0 0 0}
 #mkCam .mk_vf i:nth-child(2){right:0;top:0;border-left:0;border-bottom:0;border-radius:0 14px 0 0}
 #mkCam .mk_vf i:nth-child(3){left:0;bottom:0;border-right:0;border-top:0;border-radius:0 0 0 14px}
 #mkCam .mk_vf i:nth-child(4){right:0;bottom:0;border-left:0;border-top:0;border-radius:0 0 14px 0}
 #mkCam .mk_qr{position:absolute;left:50%;top:40%;width:196px;height:196px;margin:-98px 0 0 -98px;background:#fff;border-radius:8px;padding:8px;box-shadow:0 10px 40px rgba(0,0,0,.5);transform:rotate(-2deg)}
 #mkCam .mk_qr img{width:100%;height:100%;object-fit:contain;display:block}
 #mkCam .mk_chip{position:absolute;left:50%;top:62%;transform:translate(-50%,10px);opacity:0;transition:.35s;background:rgba(255,255,255,.97);border-radius:18px;padding:11px 18px 12px;min-width:300px;box-shadow:0 8px 30px rgba(0,0,0,.45);text-align:left}
 #mkCam .mk_chip.mk_on{opacity:1;transform:translate(-50%,0)}
 #mkCam .mk_chip small{display:block;color:#5b6270;font-size:12px;font-weight:600;letter-spacing:.02em}
 #mkCam .mk_chip b{display:block;font-size:16px;margin-top:2px;color:#1d45d4}
 #mkCam .mk_shut{position:absolute;left:50%;bottom:36px;width:66px;height:66px;margin-left:-33px;border-radius:50%;border:5px solid #fff;box-shadow:inset 0 0 0 5px #23262d,inset 0 0 0 40px #fff}
 #mkCam .mk_hint{position:absolute;left:0;right:0;top:18px;text-align:center;color:#e9ecf3;font-weight:600;font-size:14px}
 /* barra del browser */
 .mkTop{position:absolute;left:0;right:0;top:0;height:58px;background:#fff;border-bottom:1px solid #dfe3ea;display:flex;align-items:center;gap:8px;padding:0 8px 0 12px}
 .mkUrl{flex:1;height:38px;border-radius:19px;background:#eef1f6;display:flex;align-items:center;gap:8px;padding:0 14px;font-size:13.5px;color:#2a2f3a;white-space:nowrap;overflow:hidden}
 .mkUrl svg{flex:none}
 .mkDots{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:24px;font-weight:700;line-height:1;color:#333;letter-spacing:0}
 .mkDots i{display:block;width:4px;height:4px;border-radius:50%;background:#333;box-shadow:0 -7px #333,0 7px #333}
 .mkPage{position:absolute;left:0;right:0;top:59px;bottom:0;background:#fff}
 .mkPage iframe{width:100%;height:100%;border:0;display:block}
 #mkMenu{position:absolute;right:8px;top:54px;width:236px;background:#fff;border-radius:14px;box-shadow:0 10px 34px rgba(20,25,40,.35);padding:6px 0;display:none;z-index:7}
 #mkMenu.mk_on{display:block}
 #mkMenu div{padding:11px 18px;font-size:15px;display:flex;gap:12px;align-items:center}
 #mkMenu div span{width:20px;height:20px;border-radius:5px;background:#dfe3ea;flex:none}
 #mkMenu hr{border:0;border-top:1px solid #e7eaf0;margin:4px 0}
 .mkScrim{position:absolute;inset:0;background:rgba(10,14,30,.42);display:none;z-index:6}
 .mkScrim.mk_on{display:block}
 #mkDlg{position:absolute;left:24px;right:24px;top:210px;background:#fff;border-radius:22px;padding:22px 20px 14px;box-shadow:0 14px 50px rgba(0,0,0,.4);display:none;z-index:8}
 #mkDlg.mk_on{display:block}
 #mkDlg h4{margin:0 0 14px;font-size:18px}
 #mkDlg .mk_row{display:flex;gap:14px;align-items:center;margin-bottom:18px}
 #mkDlg .mk_row img{width:52px;height:52px;border-radius:12px}
 #mkDlg .mk_row b{display:block;font-size:16px} #mkDlg .mk_row small{color:#5b6270}
 #mkDlg .mk_btns{display:flex;justify-content:flex-end;gap:6px}
 .mkB{padding:10px 18px;border-radius:20px;font-weight:700;font-size:15px;color:#1d45d4}
 .mkB.p{background:#1d45d4;color:#fff}
 /* Safari / iPhone */
 #mkIos{background:#fff}
 #mkIos .mkPage{top:0;bottom:92px}
 #mkIos .mk_bar{position:absolute;left:0;right:0;bottom:0;height:92px;background:rgba(246,247,250,.98);border-top:1px solid #dfe3ea;padding:8px 16px 0}
 #mkIos .mk_bar .mk_u{height:36px;border-radius:12px;background:#e8ebf1;text-align:center;line-height:36px;font-size:14px;color:#2a2f3a}
 #mkIos .mk_bar .mk_ic{display:flex;justify-content:space-around;margin-top:10px}
 #mkIos .mk_bar .mk_ic span{width:30px;height:30px;display:grid;place-items:center;color:#1d6fe0}
 #mkSheet{position:absolute;left:0;right:0;bottom:-420px;height:400px;background:#f2f3f7;border-radius:20px 20px 0 0;padding:14px 14px 0;transition:bottom .35s;z-index:7}
 #mkSheet.mk_on{bottom:0}
 #mkSheet .mk_hd{display:flex;gap:10px;align-items:center;margin-bottom:12px} #mkSheet .mk_hd img{width:40px;height:40px;border-radius:9px}
 #mkSheet .mk_hd b{font-size:14px;display:block} #mkSheet .mk_hd small{color:#6b7280;font-size:12px}
 #mkSheet .mk_li{background:#fff;border-radius:12px;overflow:hidden}
 #mkSheet .mk_li div{padding:13px 16px;border-bottom:1px solid #eceef3;font-size:15.5px;display:flex;justify-content:space-between;align-items:center}
 #mkSheet .mk_li div:last-child{border:0}
 #mkIosAdd{position:absolute;inset:0;background:#f2f3f7;display:none;z-index:8}
 #mkIosAdd.mk_on{display:block}
 #mkIosAdd .mk_hd{display:flex;justify-content:space-between;padding:16px 16px;font-size:15.5px;border-bottom:1px solid #e0e3ea;background:#fff}
 #mkIosAdd .mk_hd b{font-size:15px}
 #mkIosAdd .mk_bd{margin:22px 16px;background:#fff;border-radius:14px;padding:14px;display:flex;gap:14px;align-items:center}
 #mkIosAdd .mk_bd img{width:60px;height:60px;border-radius:14px}
 /* schermata Home */
 #mkHome{background:linear-gradient(165deg,#bcd3ff 0%,#d9c9ff 55%,#ffd6e3 100%)}
 #mkHome .mk_grid{position:absolute;left:18px;right:18px;top:64px;display:grid;grid-template-columns:repeat(4,1fr);gap:26px 8px}
 #mkHome .mk_ap{text-align:center;font-size:11.5px;color:#222}
 #mkHome .mk_ap i{display:block;width:56px;height:56px;border-radius:14px;margin:0 auto 6px;background:rgba(255,255,255,.7)}
 #mkHome .mk_ap img{width:56px;height:56px;border-radius:14px;display:block;margin:0 auto 6px;box-shadow:0 4px 14px rgba(20,30,80,.28)}
 #mkHome .mk_ap.mk_new{opacity:0;transform:scale(.4);transition:.5s cubic-bezier(.3,1.4,.5,1)}
 #mkHome .mk_ap.mk_new.mk_on{opacity:1;transform:none}
 #mkHome .mk_toast{position:absolute;left:50%;bottom:80px;transform:translateX(-50%) translateY(14px);opacity:0;transition:.4s;background:#23262d;color:#fff;border-radius:22px;padding:10px 18px;font-size:13.5px;white-space:nowrap}
 #mkHome .mk_toast.mk_on{opacity:1;transform:translateX(-50%)}
 #mkHome .mk_dock{position:absolute;left:14px;right:14px;bottom:14px;height:76px;border-radius:26px;background:rgba(255,255,255,.45)}
 #mkSplash{background:#fff;display:none}
 #mkSplash img{position:absolute;left:50%;top:44%;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:22px}
 #mkApp{background:#fff}
 #mkApp iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
 `;
 const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
 const g=(id,d)=>{ const e=document.createElement('div'); e.id=id; e.className='mk_L'; d.appendChild(e); return e; };
 const m=document.createElement('div'); m.id='__mock'; document.body.appendChild(m);
 const ic=(n)=>`<img src="icon192.png" alt="">`;
 g('mkCam',m).innerHTML=`<div class="mk_hint">Inquadra il codice</div><div class="mk_vf"><i></i><i></i><i></i><i></i></div><div class="mk_qr"><img src="qr.svg" alt="Codice QR"></div>
   <div class="mk_chip" id="mkChip"><small>CODICE QR</small><b>taipia925-sketch.github.io ›</b></div><div class="mk_shut"></div>`;
 const lock='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5b6270" stroke-width="2.4"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
 g('mkBr',m).innerHTML=`<div class="mkTop"><div class="mkUrl" id="mkUrl">${lock}<span>taipia925-sketch.github.io/attendance-app</span></div><div class="mkDots" id="mkDots"><i></i></div></div>
   <div class="mkPage"><iframe id="__gateA" src="gate_demo.html"></iframe></div>
   <div class="mkScrim" id="mkScr"></div>
   <div id="mkMenu"><div><span></span>Nuova scheda</div><div><span></span>Cronologia</div><div><span></span>Download</div><hr><div id="mkInst"><span style="background:#1d45d4"></span><b>Installa app</b></div><div><span></span>Condividi…</div><div><span></span>Impostazioni</div></div>
   <div id="mkDlg"><h4>Installare l’app?</h4><div class="mk_row"><img src="icon192.png" alt=""><div><b>Attendance</b><small>taipia925-sketch.github.io</small></div></div><div class="mk_btns"><span class="mkB">Annulla</span><span class="mkB p" id="mkDlgOk">Installa</span></div></div>`;
 g('mkIos',m).innerHTML=`<div class="mkPage"><iframe id="__gateI" src="gate_demo.html"></iframe></div>
   <div class="mk_bar"><div class="mk_u">${'🔒'.length?'taipia925-sketch.github.io':''}</div><div class="mk_ic"><span>‹</span><span>›</span><span id="mkShare"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1d6fe0" stroke-width="2" stroke-linecap="round"><path d="M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg></span><span>▢</span><span>⧉</span></div></div>
   <div class="mkScrim" id="mkScrI"></div>
   <div id="mkSheet"><div class="mk_hd"><img src="icon192.png" alt=""><div><b>Attendance</b><small>taipia925-sketch.github.io</small></div></div>
     <div class="mk_li"><div>Copia<span>⧉</span></div><div>Aggiungi ai Preferiti<span>★</span></div><div id="mkIosHome"><b>Aggiungi alla schermata Home</b><span>＋</span></div><div>Cerca nella pagina<span>⌕</span></div></div></div>
   <div id="mkIosAdd"><div class="mk_hd"><span style="color:#1d6fe0">Annulla</span><b>Aggiungi alla schermata Home</b><b id="mkIosOk" style="color:#1d6fe0">Aggiungi</b></div><div class="mk_bd"><img src="icon192.png" alt=""><div><b>Attendance</b><small style="color:#6b7280">https://taipia925-sketch.github.io/attendance-app/</small></div></div></div>`;
 const names=['Telefono','Messaggi','Fotocamera','Foto','Mappe','Orologio','Note','Impostazioni'];
 g('mkHome',m).innerHTML=`<div class="mk_grid">${names.map(n=>`<div class="mk_ap"><i></i>${n}</div>`).join('')}<div class="mk_ap mk_new" id="mkIcon"><img src="icon192.png" alt="">Attendance</div></div><div class="mk_toast" id="mkToast">Attendance è sulla schermata Home</div><div class="mk_dock"></div>`;
 g('mkSplash',m).innerHTML=`<img src="icon192.png" alt="">`;
 g('mkApp',m).innerHTML=`<iframe id="__gate" src="gate_demo.html"></iframe>`;
 window.__mk={ show(id){ m.querySelectorAll('.mk_L').forEach(e=>e.classList.toggle('mk_on',e.id===id)); document.documentElement.style.background=(id==='mkCam')?'#14161a':'#fff'; },
   on(id,v){ document.getElementById(id).classList.toggle('mk_on',v!==false); }, hide(){ m.remove(); document.documentElement.style.background=''; } };
})();
