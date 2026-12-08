// ver.129：計画の日の見た目（日付が上に残る・ブロックの帯・休みの日）
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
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
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); v.range=14; v.startMode='today';
   v.products.forEach(o=>{o.stock=0; o.safety=Math.max(Number(o.safety)||0,20);});
   st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(3000);
 fr = p.frames().find(f=>f!==p.mainFrame());
 await fr.evaluate(()=>{ [...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()==='計画').click(); }); await p.waitForTimeout(800);
 const fe=await fr.frameElement(); const fb=await fe.boundingBox();
 // 日の並びまでスクロール
 await fr.evaluate(()=>{ const d=document.querySelector('.days'); window.scrollTo(0, d.getBoundingClientRect().top+window.scrollY-60); }); await p.waitForTimeout(400);
 await p.screenshot({path:SP+'v129_a_'+vp.width+'.png'});
 // 休みの日の見出しが切れていないか
 const cut=await fr.evaluate(()=>[...document.querySelectorAll('article.day')].map(a=>{const h=a.querySelector('.dayhead'); const out=[...h.querySelectorAll('*')].filter(el=>el.children.length===0&&el.textContent.trim()&&(el.scrollWidth>el.clientWidth+1||el.getBoundingClientRect().right>a.getBoundingClientRect().right+0.5)).map(el=>el.textContent.trim()); return out.length?a.dataset.date+':'+out.join('|'):''}).filter(Boolean));
 console.log('見出しで切れている文字:', cut.length?cut.join(' / '):'なし');
 // 帯の切れ
 const bar=await fr.evaluate(()=>[...document.querySelectorAll('article.day .srow')].map(r=>{const a=r.closest('article'),br=r.getBoundingClientRect(),ar=a.getBoundingClientRect();const k=[...r.querySelectorAll('*')].filter(el=>el.getBoundingClientRect().right>ar.right-1);return k.length?a.dataset.date:''}).filter(Boolean));
 console.log('帯が日の右端からはみ出す日:', bar.length?[...new Set(bar)].join(','):'なし');
 // 下へスクロールしても日付が見えているか
 await fr.evaluate(()=>window.scrollBy(0,900)); await p.waitForTimeout(500);
 const vis=await fr.evaluate(()=>{ const nav=document.querySelector('nav.tabs'); const nb=nav?nav.getBoundingClientRect().bottom:0; return [...document.querySelectorAll('article.day:not(.closed)')].slice(0,3).map(a=>{const l=a.querySelector('.daylabel').getBoundingClientRect(); return a.dataset.date+' 日付の上 '+Math.round(l.top)+'（タブの下 '+Math.round(nb)+'）'+(l.top>=nb-1&&l.bottom<=window.innerHeight?' 見える':' 見えない')}); });
 console.log('下へ900:', vis.join(' / '));
 await p.screenshot({path:SP+'v129_b_'+vp.width+'.png'});
 await check(fr,'計画');
 console.log('errors', errs); await b.close(); }
})();
