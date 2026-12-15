// ver.148：計画の設定（商品・人と時間・休み・店の仕事・工程・売上の取込・データ）を工房ノートの見た目にそろえる
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
(async()=>{ for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp, hasTouch:true}); console.log('=== ',vp.width); await p.waitForTimeout(1500);
 await p.locator('.nav button',{hasText:'計画の設定'}).first().click(); await p.waitForTimeout(900);
 const fr=p.frames()[1];
 // 下の段のボタンが1つも切れていないか（はみ出し・2行になっていないか）
 console.log('下の段', JSON.stringify(await fr.evaluate(()=>{ const n=document.querySelector('nav.tabs .subtabs'), R=n.getBoundingClientRect(); const bs=[...n.querySelectorAll('.subtab')]; return {数:bs.length, 切れ:bs.filter(b=>{const r=b.getBoundingClientRect(); return r.right>R.right+.5||b.scrollWidth>b.clientWidth+1;}).map(b=>b.textContent), 行:new Set(bs.map(b=>Math.round(b.getBoundingClientRect().top))).size}; })));
 for(const t of ['products','staff','holidays','routines','procs','import','data']){
   await fr.evaluate(t=>window.__bwGo(t),t); await p.waitForTimeout(500);
   const r=await fr.evaluate(()=>({kn:!!document.querySelector('.wrap.kn'), 選んだ:(document.querySelector('.subtab.on')||{}).textContent, 背景:getComputedStyle(document.querySelector('.wrap')).backgroundColor, カードの角:(c=>c?getComputedStyle(c).borderRadius:'-')(document.querySelector('.staffcard,.proccard,.pcard,.yearbox'))}));
   console.log(t.padEnd(9), JSON.stringify(r)); await check(p,t);
 }
 await fr.evaluate(()=>window.__bwGo('holidays')); await p.waitForTimeout(400);
 console.log('忙しい月', JSON.stringify(await fr.evaluate(()=>{ const bs=[...document.querySelectorAll('.busybox .busym')]; return {行:new Set(bs.map(b=>Math.round(b.getBoundingClientRect().top))).size, 切れ:bs.filter(b=>b.scrollWidth>b.clientWidth+1).length}; })));
 await fr.evaluate(()=>window.__bwGo('procs')); await p.waitForTimeout(300); await fr.evaluate(()=>scrollTo(0,600)); await p.waitForTimeout(400);
 console.log('スクロールで下の段に影', await fr.evaluate(()=>document.querySelector('nav.tabs').classList.contains('stuck')), ' 上', await fr.evaluate(()=>Math.round(document.querySelector('nav.tabs').getBoundingClientRect().top)));
 await fr.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(300);
 console.log('いちばん上では影なし', !(await fr.evaluate(()=>document.querySelector('nav.tabs').classList.contains('stuck'))));
 await p.locator('.nav button',{hasText:'計画'}).first().click(); await p.waitForTimeout(700);
 console.log('計画も kn（ver.149）', await fr.evaluate(()=>!!document.querySelector('.wrap.kn')));
 errs.length&&console.log('errors',errs); await b.close(); } })();
