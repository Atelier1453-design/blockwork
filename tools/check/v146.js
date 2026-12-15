// ver.146：在庫の画面を工房ノートの見た目にそろえる（見出し・i・棚卸しのボタン・カテゴリのチップ・ふつう／一覧・カテゴリのカード）
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
(async()=>{ for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp, hasTouch:true}); console.log('=== ',vp.width); await p.waitForTimeout(1200);
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue||'null'); if(!v) return; v.categories=['焼き菓子','クッキー缶のなかみ','ギフト']; v.products.forEach((x,i)=>{ x.category=v.categories[i%3]; }); st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(1500);
 await p.locator('.nav button',{hasText:'在庫'}).first().click(); await p.waitForTimeout(900);
 const fr=p.frames()[1];
 const look=()=>fr.evaluate(()=>{ const h=document.querySelector('.kn .head h1'), cj=document.querySelector('.stockpage .catjump'), cg=document.querySelector('.stockpage details.catgroup');
   return {見出し:h.firstChild.textContent, i:!!h.querySelector('.bwinfo'), 書体:getComputedStyle(h).fontFamily.split(',')[0], 保存先:getComputedStyle(document.querySelector('.savemode')).display,
     道具:[...document.querySelectorAll('.kntools button')].map(b=>b.textContent).join('/'), チップ:[...cj.querySelectorAll('button')].map(b=>b.textContent).join('/'), 影:getComputedStyle(cj).boxShadow!=='none',
     切りかえ:[...document.querySelectorAll('.knseg button')].map(b=>(b.className==='on'?'*':'')+b.textContent).join('|'), カードの角:getComputedStyle(cg).borderRadius, 背景:getComputedStyle(document.querySelector('.wrap.kn')).backgroundColor}; });
 console.log('はじめ', JSON.stringify(await look()));
 await fr.evaluate(()=>scrollTo(0,700)); await p.waitForTimeout(500);
 console.log('スクロール後 影', await fr.evaluate(()=>getComputedStyle(document.querySelector('.stockpage .catjump')).boxShadow!=='none'), ' チップの上', await fr.evaluate(()=>Math.round(document.querySelector('.stockpage .catjump').getBoundingClientRect().top)));
 await fr.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ document.querySelector('.kn .head .bwinfo').open=true; }); await p.waitForTimeout(300);
 console.log('i の吹き出し 左', await fr.evaluate(()=>Math.round(document.querySelector('.kn .head .bwinfotext').getBoundingClientRect().left)), '(左メニューの右は220)');
 await check(p,'在庫 i');
 await fr.evaluate(()=>{ document.querySelector('.kn .head .bwinfo').open=false; [...document.querySelectorAll('.knseg button')][1].click(); }); await p.waitForTimeout(500);
 console.log('一覧を押す', await fr.evaluate(()=>!!document.querySelector('.lmcols')), JSON.stringify((await look()).切りかえ)); await check(p,'在庫 一覧');
 await fr.evaluate(()=>{ [...document.querySelectorAll('.knseg button')][0].click(); }); await p.waitForTimeout(400);
 console.log('ふつうに戻す', await fr.evaluate(()=>!document.querySelector('.lmcols')));
 await p.locator('.nav button',{hasText:'計画'}).first().click(); await p.waitForTimeout(700);
 console.log('計画は今まで通り（kn なし）', await fr.evaluate(()=>!document.querySelector('.wrap.kn')));
 errs.length&&console.log('errors',errs); await b.close(); } })();
