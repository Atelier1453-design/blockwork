// ver.130：原材料のカテゴリの「選ぶ」・ブロックを正方形に・日付の段（スクロール中は固定）・休みの日数・新しい注文を一番上に
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
const tab=async(fr,t)=>{ const f=t=>fr.evaluate(t=>{ const b=[...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()===t); b&&b.click(); return !!b; },t); if(!(await f(t))){ await f('設定'); await new Promise(r=>setTimeout(r,200)); await f(t); } };
(async()=>{
 for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp});
 console.log('=== ',vp.width);
 // 原材料マスタ
 await p.click('.nav button[data-view="materials"]'); await p.waitForTimeout(600);
 const catBox=()=>p.evaluate(()=>{const c=document.querySelector('#mat-body .mat-pick-cat'); const tr=c.closest('tr'); let n=0,k=0; for(let r=tr.nextElementSibling;r&&!r.classList.contains('mat-group')&&!r.classList.contains('mat-biggroup');r=r.nextElementSibling){const x=r.querySelector('.mat-pick'); if(x){n++; if(x.checked)k++;}} return {cat:c.checked, mid:c.indeterminate, rows:k+'/'+n};});
 await p.click('#mat-body .mat-pick-cat'); await p.waitForTimeout(300); console.log('カテゴリを1回押す:', JSON.stringify(await catBox()));
 await p.click('#mat-body .mat-pick-cat'); await p.waitForTimeout(300); console.log('もう1回押す:', JSON.stringify(await catBox()));
 await p.click('#mat-body .mat-pick'); await p.waitForTimeout(300); console.log('1つだけ選ぶ:', JSON.stringify(await catBox()));
 await p.click('#mat-body .mat-pick-cat'); await p.waitForTimeout(300); console.log('一部のときに押す:', JSON.stringify(await catBox()));
 await p.click('#mat-body .mat-pick-cat'); await p.waitForTimeout(300);
 // ブロックワーク
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 let fr = p.frames().find(f=>f!==p.mainFrame());
 await tab(fr,'商品'); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ document.querySelector('.pcardhead').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ [...document.querySelectorAll('.pbody .chipbtn')][0].click(); }); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); v.range=14; v.startMode='today';
   v.products.forEach(o=>{o.stock=0; o.safety=Math.max(Number(o.safety)||0,20);}); v.closedDates=['2026-12-29','2026-12-30','2026-12-31']; v.openDates=[];
   st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(3000);
 fr = p.frames().find(f=>f!==p.mainFrame());
 await tab(fr,'計画'); await p.waitForTimeout(800);
 const sq=await fr.evaluate(()=>{const bs=[...document.querySelectorAll('.blkrow2 .bk')]; const r=bs.map(x=>x.getBoundingClientRect()); return {n:bs.length, notSquare:r.filter(x=>Math.abs(x.width-x.height)>0.6).length, w:r[0]&&r[0].width.toFixed(1), h:r[0]&&r[0].height.toFixed(1)};});
 console.log('ブロック:', JSON.stringify(sq));
 await fr.evaluate(()=>{ const d=document.querySelector('.days'); window.scrollTo(0, d.getBoundingClientRect().top+window.scrollY-60); }); await p.waitForTimeout(400);
 await fr.locator('.srow').first().screenshot({path:SP+'v130_bar_'+vp.width+'.png'});
 await fr.evaluate(()=>window.scrollBy(0,700)); await p.waitForTimeout(60);
 const during=await fr.evaluate(()=>{const h=document.querySelector('.days>article.day:not(.closed)>.dayhead'); return h.style.position+' 上'+Math.round(h.querySelector('.daylabel').getBoundingClientRect().top);});
 await p.waitForTimeout(700);
 const after=await fr.evaluate(()=>{const h=document.querySelector('.days>article.day:not(.closed)>.dayhead'); return (h.style.position||'ふつう')+' 上'+Math.round(h.querySelector('.daylabel').getBoundingClientRect().top);});
 console.log('スクロール中:', during, '／止まったあと:', after);
 await fr.evaluate(()=>window.scrollBy(0,300)); await p.waitForTimeout(60);
 const d2=await fr.evaluate(()=>{const a=document.querySelector('.days>article.day:not(.closed)'),h=a.querySelector('.dayhead'),c=a.querySelector('.staffrows,.procview'); return Math.round(h.getBoundingClientRect().left)+'/'+Math.round(a.getBoundingClientRect().left)+' 幅'+Math.round(h.getBoundingClientRect().width)+'/'+Math.round(a.getBoundingClientRect().width);});
 console.log('固定中の左・幅（見出し/日）:', d2);
 await check(fr,'計画');
 // 休み
 await fr.evaluate(()=>window.scrollTo(0,0)); await tab(fr,'休み'); await p.waitForTimeout(500);
 console.log('休み:', await fr.evaluate(()=>document.querySelector('.yeartot').innerText.replace(/\n/g,' ')));
 console.log('12月:', await fr.evaluate(()=>document.querySelectorAll('.ymcell')[11].innerText.replace(/\n/g,' ')));
 await fr.locator('.yearbox').screenshot({path:SP+'v130_year_'+vp.width+'.png'});
 await check(fr,'休み');
 // 注文
 await tab(fr,'注文'); await p.waitForTimeout(500);
 await fr.fill('.addbox .evname','テストの注文'); await fr.fill('.addbox input[type=date]','2027-03-01'); await fr.click('.addbox .primary'); await p.waitForTimeout(600);
 console.log('一番上の注文:', await fr.evaluate(()=>document.querySelector('.evtab .pcard').innerText.split('\n').slice(0,2).join(' ')));
 await check(fr,'注文');
 console.log('errors', errs); await b.close(); }
})();
