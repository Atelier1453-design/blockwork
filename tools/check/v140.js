// ver.140：登録済み商品の上の段（検索・並べ替え・カテゴリの順番／カテゴリのチップは止める／件数とカード・リスト）・工程をつかんで上へ・目安の「まだ大丈夫」＝安全在庫
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
const tab=async(fr,t)=>{ const f=t=>fr.evaluate(t=>{ const b=[...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()===t); b&&b.click(); return !!b; },t); if(!(await f(t))){ await f('設定'); await new Promise(r=>setTimeout(r,200)); await f(t); } };
(async()=>{
 for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 { const {b,p,errs}=await open({viewport:vp}); console.log('=== ',vp.width);
 await p.evaluate(()=>{ const st=__debug.state; const cs=['クッキー','パウンドケーキ','フィナンシェ・マドレーヌ','半生菓子','メレンゲ菓子','焼き込みタルト','ギフト','仕掛品']; st.productCategories=cs.slice(); st.products.forEach((x,i)=>{ x.category=cs[i%cs.length]; }); });
 await p.click('.nav button[data-view="products"]'); await p.waitForTimeout(500);
 console.log('段:', await p.evaluate(()=>{ const t=el=>Math.round(el.getBoundingClientRect().top); const r1=['#product-search','#product-sort','#btn-toggle-reorder','#btn-cat-order'].map(s=>t(document.querySelector(s)+'' && document.querySelector(s))); const chips=document.getElementById('product-cat-chips'); const cnt=document.getElementById('prod-count'), seg=document.getElementById('product-view-seg');
   const ch=[...chips.querySelectorAll('.cat-chip')]; const cut=ch.filter(c=>c.scrollWidth>c.clientWidth+0.5||c.getBoundingClientRect().height>40).length;
   return '1段目 '+r1.join(',')+' / チップ '+t(chips)+'（'+ch.length+'個・'+[...new Set(ch.map(t))].length+'行・切れ'+cut+'）/ 件数 '+t(cnt)+' カード '+t(seg)+' 「'+cnt.textContent+'」'; }));
 await check(p,'登録済み商品');
 await p.screenshot({path:SP+'v140_prod_'+vp.width+'.png'});
 await p.evaluate(()=>window.scrollTo(0,1500)); await p.waitForTimeout(200);
 console.log('スクロール:', await p.evaluate(()=>{ const c=document.getElementById('product-cat-chips'); const r=c.getBoundingClientRect(); return 'チップの上 '+Math.round(r.top)+' 止まり='+c.classList.contains('is-stuck')+' y='+scrollY; }));
 await p.screenshot({path:SP+'v140_prod_sc_'+vp.width+'.png'});
 await p.evaluate(()=>document.querySelectorAll('#product-cat-chips .cat-chip[data-cat]')[1].click()); await p.waitForTimeout(300);
 console.log('絞る:', await p.evaluate(()=>{ const row=document.querySelector('#view-products .prod-countrow'); return document.getElementById('prod-count').textContent+' y='+scrollY+' 件数の行の上 '+Math.round(row.getBoundingClientRect().top)+' チップの高さ '+document.getElementById('product-cat-chips').offsetHeight; }));
 await p.evaluate(()=>document.getElementById('cat-chip-all').click()); await p.waitForTimeout(200);
 console.log('すべて:', await p.evaluate(()=>document.getElementById('prod-count').textContent+' すべてon='+document.getElementById('cat-chip-all').classList.contains('on')));
 errs.length&&console.log('errors', errs); await b.close(); }
 { const {b,p,errs}=await open({viewport:vp});
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 { const f0=p.frames().find(f=>f!==p.mainFrame()); await tab(f0,'商品'); await p.waitForTimeout(300); await f0.evaluate(()=>{ document.querySelector('.pcardhead').click(); }); await p.waitForTimeout(300); await f0.evaluate(()=>{ [...document.querySelectorAll('.pbody .chipbtn')][0].click(); }); await p.waitForTimeout(1500); }
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); v.procs=Array.from({length:16},(_,i)=>({id:'k'+i,label:'工程'+(i+1),days:{},post:false}));
   v.products.forEach((x,i)=>{ x.status='sale'; x.active=true; x.safety=i===0?6:0; x.stock=10; x.rough=null; x.dow={0:2,1:2,2:2,3:2,4:2,5:2,6:2}; }); st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 let fr=null; for(const f of p.frames()){ if(f===p.mainFrame()) continue; try{ if(await f.evaluate(()=>!!document.querySelector('nav.tabs'))) fr=f; }catch(e){} }
 // 在庫：目安
 await tab(fr,'在庫'); await p.waitForTimeout(600);
 const pid0=await p.evaluate(()=>JSON.parse(__debug.state.blockworkValue).products[0].id);
 console.log('安全在庫などの設定ボタン:', await fr.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.textContent.includes('安全在庫などの設定')).length));
 const row='.skrow[data-pid="'+pid0+'"]';
 await fr.evaluate((row)=>{ document.querySelector(row+' .roughset').click(); },row); await p.waitForTimeout(200);
 console.log('目安:', await fr.evaluate((row)=>[...document.querySelectorAll(row+' .roughin')].map(l=>l.innerText.replace(/\s+/g,'')+'='+l.querySelector('input').value).join(' ')+' | '+document.querySelector(row).querySelector('.lvchip').textContent,row));
 const inp=fr.locator(row+' .roughin input').nth(1); await inp.click(); await inp.fill('9'); await inp.press('Enter'); await p.waitForTimeout(400);
 console.log('まだ大丈夫を9に → 安全在庫', await p.evaluate(()=>{ const x=JSON.parse(__debug.state.blockworkValue).products[0]; return x.safety+' rough '+JSON.stringify(x.rough); }), '|', await fr.evaluate((row)=>document.querySelector(row+' .sk-dsub').textContent+' / '+document.querySelector(row+' .lvchip').textContent,row));
 await fr.evaluate((row)=>{ const r=document.querySelector(row+' .roughset'); if(!document.querySelector(row+' .roughbox')) r.click(); },row); await p.waitForTimeout(200);
 const inp0=fr.locator(row+' .roughin input').nth(0); await inp0.click(); await inp0.fill('20'); await inp0.press('Enter'); await p.waitForTimeout(400);
 console.log('たっぷりだけ20 → 安全在庫', await p.evaluate(()=>JSON.parse(__debug.state.blockworkValue).products[0].safety));
 await fr.evaluate((row)=>document.querySelector(row).scrollIntoView({block:'center'}),row);
 await fr.locator(row).screenshot({path:SP+'v140_rough_'+vp.width+'.png'});
 await check(fr,'在庫');
 // 工程：つかんで上のはしへ
 await tab(fr,'工程'); await p.waitForTimeout(500);
 await fr.evaluate(()=>window.scrollTo(0,900)); await p.waitForTimeout(200);
 const fb=await (await fr.frameElement()).boundingBox();
 const g=await fr.evaluate(()=>{ const gs=[...document.querySelectorAll('.grip')].filter(x=>{const r=x.getBoundingClientRect(); return r.top>300&&r.bottom<innerHeight-100;}); const r=gs[0].getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
 await p.mouse.move(fb.x+g.x,fb.y+g.y); await p.mouse.down(); await p.waitForTimeout(100);
 let mins=[];
 for(let k=0;k<12;k++){ await p.mouse.move(fb.x+g.x,fb.y+g.y-(g.y-5)*(k+1)/12); await p.waitForTimeout(80); mins.push(await fr.evaluate(()=>{ const d=document.querySelector('.dragitem.dragging'), nv=document.querySelector('nav.tabs'); return Math.round(d.getBoundingClientRect().top-nv.getBoundingClientRect().bottom); })); }
 await p.waitForTimeout(600);
 mins.push(await fr.evaluate(()=>{ const d=document.querySelector('.dragitem.dragging'), nv=document.querySelector('nav.tabs'); return Math.round(d.getBoundingClientRect().top-nv.getBoundingClientRect().bottom); }));
 const sy=await fr.evaluate(()=>scrollY);
 await p.mouse.up(); await p.waitForTimeout(300);
 console.log('上へ：つかんだ行の上 − タブの下', mins.join(','), ' 最小', Math.min(...mins), ' scrollY', sy);
 errs.length&&console.log('errors', errs); await b.close(); }
 }
})();
