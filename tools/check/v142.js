// ver.142：「まるごとやめる」で、その日のメニューから消える（ならしで動いたメニュー・メニュー確定の日も）
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const tab=async(fr,t)=>{ const f=t=>fr.evaluate(t=>{ const b=[...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()===t); b&&b.click(); return !!b; },t); if(!(await f(t))){ await f('設定'); await new Promise(r=>setTimeout(r,200)); await f(t); } };
const frame=async p=>{ for(const f of p.frames()){ if(f===p.mainFrame()) continue; try{ if(await f.evaluate(()=>!!document.querySelector('nav.tabs'))) return f; }catch(e){} } };
(async()=>{ const vp={width:1180,height:820};
 const {b,p,errs}=await open({viewport:vp});
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 let fr=p.frames().find(f=>f!==p.mainFrame());
 await tab(fr,'商品'); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ document.querySelector('.pcardhead').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ [...document.querySelectorAll('.pbody .chipbtn')][0].click(); }); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); v.products.forEach(x=>{ x.status='sale'; x.active=true; x.safety=10; x.stock=0; }); st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2500); fr=await frame(p);
 const plan=()=>fr.evaluate(()=>{ const v=JSON.parse(window.parent.__debug.state.blockworkValue); return window.__bwQe(v).map(d=>({date:d.date,tasks:(d.tasks||[]).map(k=>({pid:k.pid,name:k.name,od:k.od,lv:k.leveled||null,c:!!k.cancelled}))})); });
 let P=await plan(); const lv=[].concat(...P.map(d=>d.tasks.filter(k=>k.lv&&!k.c).map(k=>({...k,date:d.date}))));
 console.log('ならしで動いたメニュー:', lv.map(k=>k.name+' '+k.lv+'→'+k.date).join(' / ')||'なし');
 const kill=async(date,name)=>{
   await fr.evaluate(([date,name])=>{ const a=document.querySelector('article.day[data-date="'+date+'"]'); [...a.querySelectorAll('.procview .spchip')].find(c=>c.textContent.startsWith(name)).click(); },[date,name]); await p.waitForTimeout(400);
   const bt=await fr.evaluate(()=>[...document.querySelectorAll('.pvpanel button')].map(b=>b.textContent.trim()));
   if(!bt.includes('まるごとやめる')) return 'ボタンがない: '+name+' '+bt.join(',');
   await fr.evaluate(()=>[...document.querySelectorAll('.pvpanel button')].find(b=>b.textContent.trim()==='まるごとやめる').click()); await p.waitForTimeout(300);
   const open1=await fr.evaluate(()=>document.querySelectorAll('.pvpanel').length);
   await fr.evaluate(()=>[...document.querySelectorAll('.pvpanel button')].find(b=>b.textContent.includes('閉じて反映')).click()); await p.waitForTimeout(800);
   const left=await fr.evaluate(([date,name])=>{ const a=document.querySelector('article.day[data-date="'+date+'"]'); return [...a.querySelectorAll('.procview .spchip')].filter(c=>c.textContent.startsWith(name)).length; },[date,name]);
   const Q=await plan(); const t=(Q.find(d=>d.date===date)||{tasks:[]}).tasks.find(k=>k.name===name);
   return '押したあとパネル '+open1+'（開いたまま）／反映後 '+date+' の「'+name+'」のチップ '+left+'個・計画 '+(t?(t.c?'やめた':'残っている'):'なし');
 };
 await tab(fr,'計画'); await p.waitForTimeout(600);
 if(lv[0]) console.log('ならしの分をやめる:', await kill(lv[0].date,lv[0].name));
 // ならしで動いていないメニュー（いちばん先の日）
 P=await plan(); const d0=[...P].reverse().find(d=>d.tasks.some(k=>!k.c&&!k.lv)); const nm=d0.tasks.find(k=>!k.c&&!k.lv).name;
 console.log('ふつうのメニューをやめる:', await kill(d0.date,nm));
 // 前の日に出ている仕込み（◯/◯用）のチップから
 const pre=await fr.evaluate(()=>{ for(const a of document.querySelectorAll('article.day')){ const c=[...a.querySelectorAll('.procview .spchip')].find(c=>/用/.test(c.textContent)); if(c) return {date:a.dataset.date,name:c.textContent.split(/[（ ]/)[0]}; } return null; });
 console.log('前の日の仕込みのチップ:', pre?pre.date+' '+pre.name:'なし');
 await check(fr,'計画');
 errs.length&&console.log('errors',errs); await b.close(); })();
