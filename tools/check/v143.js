// ver.143：ブロックワークを同じページの中（shadow DOM）で動かす。保存・行き来・数字の欄・スクロール・縦の組みかえ
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
const tab=async(fr,t)=>{ const f=t=>fr.evaluate(t=>{ const b=[...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()===t); b&&b.click(); return !!b; },t); if(!(await f(t))){ await f('設定'); await new Promise(r=>setTimeout(r,200)); await f(t); } };
(async()=>{ for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp, hasTouch:true}); console.log('=== ',vp.width);
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2000);
 const fr=p.frames()[1];
 console.log('iframe:', await p.evaluate(()=>document.querySelectorAll('iframe').length), ' 影の部屋:', await p.evaluate(()=>!!document.getElementById('bw-host').shadowRoot));
 await tab(fr,'商品'); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ document.querySelector('.pcardhead').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ [...document.querySelectorAll('.pbody .chipbtn')][0].click(); }); await p.waitForTimeout(1500);
 console.log('保存（はじめのデータ）:', await p.evaluate(()=>{ const v=__debug.state.blockworkValue; return v? JSON.parse(v).products.length+'品':'なし'; }));
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); const cs=['焼き菓子','パウンドケーキ','クッキー']; v.categories=cs;
   for(let i=0;i<36;i++){ const o=JSON.parse(JSON.stringify(v.products[0])); o.id='x'+i; o.code='x'+String(i).padStart(2,'0'); o.name='ためし'+i; o.category=cs[i%3]; o.status='sale'; o.active=true; o.stock=5; o.safety=3; v.products.push(o); }
   st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2000);
 // 在庫：数字の欄・保存
 await tab(fr,'在庫'); await p.waitForTimeout(500);
 const row=await fr.evaluate(()=>{ const r=document.querySelector('.skrow[data-pid="x0"]'); return !!r; });
 const inp=fr.locator('.skrow[data-pid="x0"] input').first();
 await inp.tap(); await p.waitForTimeout(250);
 console.log('数字の欄を押す → 全部選ぶ:', await fr.evaluate(()=>{ const el=document.activeElement; return el? (el.selectionStart+'-'+el.selectionEnd+'/'+el.value.length):'選ばれていない'; }));
 await p.keyboard.type('17'); await p.keyboard.press('Enter'); await p.waitForTimeout(600);
 console.log('在庫を17に → 工房ノートの保存データ:', await p.evaluate(()=>JSON.parse(__debug.state.blockworkValue).products.find(x=>x.id==='x0').stock));
 // 縦・横の組みかえ（780px より狭いと3段）
 console.log('在庫の行の高さ:', await fr.evaluate(()=>{ const r=document.querySelector('.skrow[data-pid="x0"]'); return Math.round(r.getBoundingClientRect().height)+'px 幅'+Math.round(r.getBoundingClientRect().width)+' 段組み '+getComputedStyle(r).gridTemplateAreas.slice(0,60); }));
 // スクロール：タブの段は上に止まる
 await p.evaluate(()=>window.scrollTo(0,1200)); await p.waitForTimeout(300);
 console.log('スクロール後 タブの段の上:', await fr.evaluate(()=>Math.round(document.querySelector('nav.tabs').getBoundingClientRect().top)), ' カテゴリのチップの上:', await fr.evaluate(()=>Math.round(document.querySelector('.stockpage .catjump').getBoundingClientRect().top)));
 // ほかの画面へ行って、スクロールしてから戻る
 await p.click('.nav button[data-view="products"]'); await p.waitForTimeout(500); await p.evaluate(()=>window.scrollTo(0,300)); await p.waitForTimeout(300);
 await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(1200);
 console.log('戻ると在庫の見ていた位置:', await p.evaluate(()=>Math.round(scrollY)));
 await check(fr,'在庫');
 // 工房ノートから商品を開く
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); v.products.find(x=>x.id==='x5').code='A-05'; st.blockworkValue=JSON.stringify(v); st.products[0].planning=Object.assign(st.products[0].planning||{}, {productCode:'A-05'}); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(1500);
 await p.evaluate(()=>__debug.showProductDetail(__debug.state.products[0].id)); await p.waitForTimeout(600);
 await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='編集する'); b&&b.click(); }); await p.waitForTimeout(800);
 const gb=await p.evaluate(()=>{ const b=[...document.querySelectorAll('.goto-bw-btn')].find(b=>b.offsetParent); if(b){ b.click(); return b.textContent.trim(); } return null; });
 await p.waitForTimeout(2500);
 console.log('詳細の「'+gb+'」→ ブロックワークで開いた商品:', await fr.evaluate(()=>{ const o=[...document.querySelectorAll('.pcard')].find(c=>c.querySelector('.pbody')); return o? o.querySelector('.pcardhead').textContent.slice(0,30):'なし'; }), ' 画面', await p.evaluate(()=>document.querySelector('.view.active').id));
 // ブロックワークから原価計算を開く
 const ok=await fr.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='原価計算で編集'); if(b){ b.click(); return true; } return false; });
 await p.waitForTimeout(800);
 console.log('「原価計算で編集」→', ok, await p.evaluate(()=>document.querySelector('.view.active').id));
 if(vp.width===820){ await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(800); await tab(fr,'計画'); await p.waitForTimeout(500); await p.screenshot({path:SP+'v143_plan_820.png'}); }
 errs.length&&console.log('errors',errs); await b.close(); } })();
