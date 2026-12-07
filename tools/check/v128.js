// ver.128：計画の日はいつも開いた形・作業時間はタップで変える／在庫タブの見た目
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
const ONLY=process.env.ONLY||'';
(async()=>{
 for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp});
 console.log('=== ',vp.width);
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 let fr = p.frames().find(f=>f!==p.mainFrame());
 await fr.evaluate(()=>{ [...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()==='商品').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ document.querySelector('.pcardhead').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ [...document.querySelectorAll('.pbody .chipbtn')][0].click(); }); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue);
   const TD=(d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(new Date());
   v.products.forEach((o,i)=>{ if(i%3===0) o.stockMark={k:'num',d:TD}; if(i%4===1){o.safetyOverride=8;} });
   st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2500);
 fr = p.frames().find(f=>f!==p.mainFrame());
 if(!ONLY||ONLY==='stock'){
 await fr.evaluate(()=>{ [...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()==='在庫').click(); }); await p.waitForTimeout(600);
 await fr.evaluate(()=>{ document.querySelectorAll('details.catgroup').forEach(d=>d.open=true); }); await p.waitForTimeout(300);
 await p.screenshot({path:SP+'v128_stock_'+vp.width+'.png'});
 const g=fr.locator('details.catgroup').first(); await g.screenshot({path:SP+'v128_stockcat_'+vp.width+'.png'});
 await check(fr,'在庫');
 }
 if(!ONLY||ONLY==='plan'){
 await fr.evaluate(()=>{ [...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()==='計画').click(); }); await p.waitForTimeout(800);
 const info=await fr.evaluate(()=>[...document.querySelectorAll('article.day')].slice(0,4).map(a=>({d:a.dataset.date,open:a.classList.contains('isopen'),closed:a.classList.contains('closed'),w:Math.round(a.getBoundingClientRect().width),pv:!!a.querySelector('.procview,.detail')})));
 console.log('日', JSON.stringify(info));
 const wt=fr.locator('article.day:not(.closed) .worktime').first();
 await wt.click(); await p.waitForTimeout(400);
 console.log('作業時間タップ→ 入力欄', await fr.locator('article.day .finbybox input[type=time]').count());
 await fr.locator('article.day .finbybox input[type=time]').first().fill('09:20'); await p.waitForTimeout(600);
 console.log('はじまり', await fr.locator('article.day:not(.closed) .worktime').first().textContent(), '／予想', await fr.locator('article.day:not(.closed) .daytime').first().textContent());
 await p.screenshot({path:SP+'v128_plan_'+vp.width+'.png'});
 await wt.click(); await p.waitForTimeout(300);
 console.log('もう一度タップで閉じる → 入力欄', await fr.locator('article.day .finbybox input[type=time]').count());
 await check(fr,'計画');
 }
 console.log('errors', errs); await b.close(); }
})();
