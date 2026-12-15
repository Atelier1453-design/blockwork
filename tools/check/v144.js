// ver.144：ブロックワークの商品の設定を、登録済み商品の詳細にいっしょに出す（統合の2段目）
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
const tab=async(fr,t)=>{ const f=t=>fr.evaluate(t=>{ const b=[...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()===t); b&&b.click(); return !!b; },t); if(!(await f(t))){ await f('設定'); await new Promise(r=>setTimeout(r,200)); await f(t); } };
const emb=(p,fn,arg)=>p.evaluate(([src,arg])=>{ const h=document.getElementById('pd-bw-host'); const r=h&&h.shadowRoot; return (new Function('return ('+src+')'))()(r,arg); },[fn.toString(),arg]);
(async()=>{ for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp, hasTouch:true}); p.on('console',m=>{ if(m.type()==='error'||m.type()==='warning') console.log('console:',m.text().slice(0,300)); }); console.log('=== ',vp.width);
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2000);
 let fr=p.frames()[1];
 await tab(fr,'商品'); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ document.querySelector('.pcardhead').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ [...document.querySelectorAll('.pbody .chipbtn')][0].click(); }); await p.waitForTimeout(1500);
 // 原価計算の商品 p0（クッキー0）とブロックワークの商品をつなぐ。p1 はブロックワークにない。ブロックワークだけの商品も1つ
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue);
   v.products[0].code='C-00'; v.products[0].name='クッキー0'; v.products[0].safety=4;
   v.products[1].code=''; v.products[1].name='ブロックワークだけの商品';
   v.products=v.products.filter(x=>x.name!=='クッキー1');
   st.blockworkValue=JSON.stringify(v); st.products[0].planning=Object.assign({},st.products[0].planning,{productCode:'C-00'}); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2000);
 await tab(fr,'商品'); await p.waitForTimeout(400);
 console.log('説明:', await fr.evaluate(()=>(document.querySelector('.prodpage .pdnote')||{}).textContent));
 // つながっている商品を押す → 登録済み商品の詳細
 await fr.evaluate(()=>{ [...document.querySelectorAll('.pcardhead')].find(h=>h.textContent.includes('C-00')).click(); }); await p.waitForTimeout(1500);
 console.log('押した → 画面', await p.evaluate(()=>document.querySelector('.view.active').id), ' 戻るボタン', await p.evaluate(()=>document.querySelector('#view-product-detail .detail-back').textContent));
 console.log('詳細の中のブロックワーク:', await emb(p,R=>R? [...R.querySelectorAll('.row>span:first-child')].map(x=>x.textContent).slice(0,8).join('・')+' / 原価計算で編集='+[...R.querySelectorAll('button')].some(b=>b.textContent==='原価計算で編集')+' 削除='+[...R.querySelectorAll('button')].some(b=>b.textContent==='削除') :'なし'));
 console.log('見えている位置: カードの上', await p.evaluate(()=>Math.round(document.getElementById('pd-bw-card').getBoundingClientRect().top)));
 // 安全在庫を詳細で直す
 const lab=await emb(p,R=>{ const r=[...R.querySelectorAll('.row')].find(r=>/安全在庫/.test((r.querySelector('span')||{}).textContent||'')&&r.querySelector('input')); return r? r.querySelector('span').textContent:null; });
 const inp=p.locator('#pd-bw-host .row', {hasText: lab}).locator('input').first();
 await inp.tap(); await p.waitForTimeout(250); await p.keyboard.type('9'); await p.keyboard.press('Enter'); await p.waitForTimeout(700);
 console.log('「'+lab+'」を9に → 保存データ', await p.evaluate(()=>JSON.parse(__debug.state.blockworkValue).products.find(x=>x.code==='C-00').safety), ' 計画の画面の中の値', await fr.evaluate(()=>window.__bwApi.s.products.find(x=>x.code==='C-00').safety));
 await check(p,'登録済み商品の詳細');
 if(vp.width===820){ await p.evaluate(()=>{ const c=document.getElementById('pd-bw-card'); window.scrollTo(0, c.getBoundingClientRect().top+scrollY-10); }); await p.waitForTimeout(300); await p.screenshot({path:SP+'v144_detail_820.png'}); await p.evaluate(()=>window.scrollBy(0,1100)); await p.waitForTimeout(200); await p.screenshot({path:SP+'v144_detail_820b.png'}); }
 // 戻る → ブロックワーク
 await p.click('#view-product-detail .detail-back'); await p.waitForTimeout(800);
 console.log('戻る → 画面', await p.evaluate(()=>document.querySelector('.view.active').id));
 // ブロックワークだけの商品 → その場で開く
 await fr.evaluate(()=>{ [...document.querySelectorAll('.pcardhead')].find(h=>h.textContent.includes('ブロックワークだけ')).click(); }); await p.waitForTimeout(600);
 console.log('ブロックワークだけの商品 → 画面', await p.evaluate(()=>document.querySelector('.view.active').id), ' その場で開いた', await fr.evaluate(()=>!!document.querySelector('.pcard .pbody')));
 // ブロックワークにない商品の詳細 → 入れる
 await p.evaluate(()=>__debug.showProductDetail('p1')); await p.waitForTimeout(1200);
 console.log('ないとき:', await emb(p,R=>R?R.textContent.slice(0,80):'なし'));
 await p.locator('#pd-bw-host .pdbw-add').click(); await p.waitForTimeout(1500);
 console.log('入れたあと:', await p.evaluate(()=>JSON.parse(__debug.state.blockworkValue).products.filter(x=>x.name==='クッキー1').length+'件'), await emb(p,R=>R?!!R.querySelector('.pbody'):false));
 // 原価計算の「ブロックワークで編集する」は、これまでどおりブロックワークの中で開く
 errs.length&&console.log('errors',errs); await b.close(); } })();
