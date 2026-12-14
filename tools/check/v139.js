// ver.139：ラベル貼り（土日の工程）を、担当のパートさんが単発で出る金曜へ／単発のチップの文字／やめない・やめる／日の見出しに人の行／工程タブ
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
const tab=async(fr,t)=>{ const f=t=>fr.evaluate(t=>{ const b=[...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()===t); b&&b.click(); return !!b; },t); if(!(await f(t))){ await f('設定'); await new Promise(r=>setTimeout(r,200)); await f(t); } };
(async()=>{
 for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp});
 console.log('=== ',vp.width);
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 let fr = p.frames().find(f=>f!==p.mainFrame());
 await tab(fr,'商品'); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ document.querySelector('.pcardhead').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ [...document.querySelectorAll('.pbody .chipbtn')][0].click(); }); await p.waitForTimeout(1500);
 const setup=async(spot)=>{ await p.evaluate((spot)=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue);
   const sh=(days)=>Object.fromEntries(days.map(d=>[d,{start:'09:00',end:'18:00'}]));
   v.staff=[Object.assign({},v.staff[0],{id:'s1',name:'トモヒロ',shifts:sh([0,1,2,3,5,6])}),Object.assign({},v.staff[0],{id:'s2',name:'パートさん',shifts:sh([0,6]),prio:{}})];
   v.procs=[{id:'mix',label:'仕込み',days:{},post:false},{id:'bag',label:'袋入れ',days:{3:1},post:false},{id:'label',label:'ラベル貼り',days:{0:1,6:1},post:true}];
   const mk=(id,name)=>({id,name,code:id,category:'焼き菓子',unit:'袋',yieldBase:6,multis:[1],maxMulti:1,stock:2,stockMark:{k:'num',d:'2026-12-14'},safety:6,active:true,status:'sale',procOrder:['mix','bag','label'],procs:{mix:{s1:{setup:10,per:20}},bag:{s1:{setup:5,per:10}},label:{s2:{setup:5,per:10,pref:'assign'}}},season:{months:[]},uses:[],dow:{0:3,1:3,2:3,3:3,4:3,5:3,6:3}});
   v.categories=['焼き菓子']; v.products=[1,2,3,4,5,6,7,8,9,10].map(i=>mk('c'+i,'クッキー'+i));
   v.closedDays=[4]; v.closedDates=[]; v.openDates=[]; v.lockedDays={}; v.madeLog={}; v.moves={}; v.events=[]; v.orderOnlyDates=[];
   v.startMode='date'; v.startDate='2026-12-14'; v.range=14;
   v.spotShifts=spot?{'2026-12-18':[{staffId:'s2',start:'10:00',end:'15:00'}]}:{};
   st.blockworkValue=JSON.stringify(v); },spot);
   await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2500); fr = p.frames().find(f=>f!==p.mainFrame()); };
 const labels=()=>fr.evaluate(()=>{ const v=JSON.parse(window.parent.__debug.state.blockworkValue); const P=window.__bwQe(v);
   return P.filter(d=>!d.closed).map(d=>{ const L=[]; (d.lanes||[]).forEach(l=>(l.items||l.tasks||l.blocks||[]).forEach(it=>{ if(it&&(it.prid==='label'||it.proc==='label')) L.push(l.staff.name); })); return d.date.slice(5)+':'+L.length+(L.length?'('+[...new Set(L)].join()+')':''); }).slice(0,8).join(' '); });
 if (vp.width===1180) {
   await setup(false); console.log('単発なし ラベル貼り:', await labels());
   const keys=await fr.evaluate(()=>{ const v=JSON.parse(window.parent.__debug.state.blockworkValue); const d=window.__bwQe(v).find(d=>!d.closed&&d.lanes&&d.lanes.length); return Object.keys(d.lanes[0]).join(',')+' / item:'+JSON.stringify(Object.values(d.lanes[0]).find(x=>Array.isArray(x)&&x.length)&&Object.values(d.lanes[0]).find(x=>Array.isArray(x)&&x.length)[0]).slice(0,300); });
   console.log('lane keys', keys);
 }
 await setup(true); console.log('金曜に単発 ラベル貼り:', await labels());
 await tab(fr,'計画'); await p.waitForTimeout(800);
 // 単発のチップの文字が切れていない
 console.log('単発チップ:', await fr.evaluate(()=>[...document.querySelectorAll('.sname2.spot')].map(b=>{ const t=b.querySelector('.spottag'); return b.innerText.replace(/\n/g,'|')+' 切れ='+(b.scrollWidth>b.clientWidth+0.5||t.scrollWidth>t.clientWidth+0.5)+' w='+b.clientWidth; }).join(' / ')));
 // 日の見出しに人の行が入っている・スクロールで止まる
 const art='.days>article.day[data-date="2026-12-18"]';
 console.log('見出しの中の人の行:', await fr.evaluate((art)=>{ const a=document.querySelector(art); return a.querySelectorAll('.dayhead .srow').length+' 行 / 追加の行は外:'+!!a.querySelector(':scope>.staffrows.addrows .srow.add'); },art));
 await fr.evaluate((art)=>{ const a=document.querySelector(art); window.scrollTo(0, a.getBoundingClientRect().top+window.scrollY+300); },art);
 await p.waitForTimeout(150);
 console.log('スクロール中:', await fr.evaluate((art)=>{ const a=document.querySelector(art), h=a.querySelector('.dayhead'), nav=document.querySelector('nav.tabs'); const r=h.getBoundingClientRect(); const rows=[...h.querySelectorAll('.srow')].map(x=>x.getBoundingClientRect()); return 'fixed='+/fixed/.test(h.style.cssText)+' top='+Math.round(r.top)+' nav='+Math.round(nav.getBoundingClientRect().bottom)+' 人の行が見える='+rows.every(q=>q.top>=r.top-0.5&&q.bottom<=r.bottom+0.5&&q.top>=0); },art));
 await p.waitForTimeout(700);
 console.log('止まったあと:', await fr.evaluate((art)=>{ const h=document.querySelector(art+' .dayhead'); const r=h.getBoundingClientRect(); return 'transform='+/translate/.test(h.style.cssText)+' top='+Math.round(r.top); },art));
 await p.screenshot({path:SP+'v139_stuck_'+vp.width+'.png'});
 await fr.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(700);
 await fr.locator(art).screenshot({path:SP+'v139_day_'+vp.width+'.png'});
 // 土曜のラベル貼りを「前の営業日へ」→ 金曜（単発の日）へ
 const sat='.days>article.day[data-date="2026-12-19"]';
 const r1=await fr.evaluate((sat)=>{ const a=document.querySelector(sat); const row=[...a.querySelectorAll('.sprow')].find(r=>r.querySelector('.ptag').textContent.includes('ラベル')); if(!row) return 'ラベルの行なし'; row.querySelector('.spitems button').click(); return row.querySelector('.spitems button').textContent; },sat);
 await p.waitForTimeout(400);
 const r2=await fr.evaluate((sat)=>{ const a=document.querySelector(sat); const bs=[...a.querySelectorAll('button.swapbtn')].filter(b=>b.textContent==='前の営業日へ'&&/ラベル/.test((b.closest('.prow,li,div')||{}).textContent||'')); window.__rows=[...a.querySelectorAll('button.swapbtn')].filter(b=>b.textContent==='前の営業日へ').map(b=>(b.parentElement.parentElement.textContent||'').slice(0,40)); if(!bs.length) return 'ボタンなし'; let msg=''; const oa=window.alert; window.alert=m=>{msg=m}; bs[0].click(); window.alert=oa; return msg||'押せた'; },sat);
 await p.waitForTimeout(300);
 await fr.evaluate((sat)=>{ const b=[...document.querySelector(sat).querySelectorAll('button')].find(b=>/閉じて反映する/.test(b.textContent)); b&&b.click(); },sat);
 await p.waitForTimeout(500);
 console.log('rows', await fr.evaluate(()=>JSON.stringify(window.__rows)));console.log('土曜のラベル貼り('+r1+') 前の営業日へ:', r2, ' moves:', await p.evaluate(()=>JSON.stringify(JSON.parse(__debug.state.blockworkValue).moves)));
 // 単発をやめる → やめない／やめる
 await fr.evaluate(()=>document.querySelector('.sname2.spot').click()); await p.waitForTimeout(200);
 console.log('聞き方:', await fr.evaluate(()=>{ const b=document.querySelector('.askbox'); return b?b.innerText.replace(/\n+/g,' | '):'なし'; }));
 await check(fr,'やめる確認');
 await fr.evaluate(()=>document.querySelector('.askno').click()); await p.waitForTimeout(300);
 console.log('やめない→単発:', await p.evaluate(()=>JSON.stringify(JSON.parse(__debug.state.blockworkValue).spotShifts)));
 await fr.evaluate(()=>document.querySelector('.sname2.spot').click()); await p.waitForTimeout(200);
 await fr.evaluate(()=>document.querySelector('.askyes').click()); await p.waitForTimeout(500);
 console.log('やめる→単発:', await p.evaluate(()=>JSON.stringify(JSON.parse(__debug.state.blockworkValue).spotShifts)));
 await check(fr,'計画');
 errs.length&&console.log('errors', errs); await b.close(); }
})();
