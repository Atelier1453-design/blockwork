// ver.139：原価計算の減耗／材料名コピーはカテゴリから／工程タブ（追加が上・つかんで動かすときのスクロール）
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
const tab=async(fr,t)=>{ const f=t=>fr.evaluate(t=>{ const b=[...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()===t); b&&b.click(); return !!b; },t); if(!(await f(t))){ await f('設定'); await new Promise(r=>setTimeout(r,200)); await f(t); } };
(async()=>{
 for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp}); console.log('=== ',vp.width);
 await p.evaluate(()=>{ const st=__debug.state; const add=(id,name,price,o)=>st.materials.push(Object.assign({id,name,unit:'g',qty:1000,price:price*1000,unitPrice:price,category:'製菓材料',kind:'food',priceUpdatedAt:'2026-12'},o||{}));
   add('zz1','テスト砂糖',0.3); add('zz2','テスト牛乳',0.2,{unit:'ml'}); add('zz3','テスト卵',30,{unit:'個',qty:10,price:300}); __debug.rebuildMaterialIndex(); });
 await p.click('.nav button[data-view="products"]'); await p.waitForTimeout(300);
 await p.click('[data-view="calc"]'); await p.waitForTimeout(500);
 const setRow=async(i,name,qty)=>{ await p.evaluate(([i,name,qty])=>{ let trs=document.querySelectorAll('#ing-body tr'); while(trs.length<=i){ document.querySelector('[data-add="ing"]').click(); trs=document.querySelectorAll('#ing-body tr'); } const tr=trs[i]; const n=tr.querySelector('.row-name'); n.value=name; n.dispatchEvent(new Event('input',{bubbles:true})); n.dispatchEvent(new Event('change',{bubbles:true})); const q=tr.querySelector('.row-qty'); q.value=qty; q.dispatchEvent(new Event('input',{bubbles:true})); q.dispatchEvent(new Event('change',{bubbles:true})); },[i,name,qty]); await p.waitForTimeout(150); };
 await setRow(0,'テスト砂糖',600); await setRow(1,'テスト牛乳',400); await setRow(2,'テスト卵',3);
 const st=()=>p.evaluate(()=>({sum:document.getElementById('ing-qty-base').textContent, loss:document.getElementById('ing-loss-base').textContent, note:document.getElementById('f-loss-note').innerText.replace(/\n/g,' / '), y:document.getElementById('f-yield-count').value, show:getComputedStyle(document.getElementById('ing-loss-row')).display}));
 console.log('はじめ:', JSON.stringify(await st()));
 await p.evaluate(()=>{ const u=document.getElementById('f-yield-unit'); u.value='g'; u.dispatchEvent(new Event('input',{bubbles:true})); });
 await p.evaluate(()=>{ const l=document.getElementById('f-loss'); l.value='12'; l.dispatchEvent(new Event('change',{bubbles:true})); }); await p.waitForTimeout(200);
 console.log('減耗12%・単位g:', JSON.stringify(await st()));
 await setRow(0,'テスト砂糖',700); await p.waitForTimeout(200);
 console.log('砂糖を700に:', JSON.stringify(await st()));
 await p.evaluate(()=>{ const y=document.getElementById('f-yield-count'); y.value='900'; y.dispatchEvent(new Event('input',{bubbles:true})); y.dispatchEvent(new Event('change',{bubbles:true})); }); await p.waitForTimeout(200);
 console.log('出来高を手で900:', JSON.stringify(await st()));
 await p.evaluate(()=>document.getElementById('f-loss-auto').click()); await p.waitForTimeout(200);
 console.log('自動に戻す:', JSON.stringify(await st()));
 await p.evaluate(()=>{ const u=document.getElementById('f-yield-unit'); u.value='個'; u.dispatchEvent(new Event('input',{bubbles:true})); }); await p.waitForTimeout(200);
 console.log('単位を個に:', JSON.stringify(await st()));
 await p.evaluate(()=>{ const u=document.getElementById('f-yield-unit'); u.value='g'; u.dispatchEvent(new Event('input',{bubbles:true})); }); await p.waitForTimeout(200);
 await p.evaluate(()=>document.getElementById('ing-loss-row').scrollIntoView({block:'center'})); await p.waitForTimeout(100);
 await p.locator('.ing-table-multi').screenshot({path:SP+'v139_loss_'+vp.width+'.png'});
 await check(p,'減耗');
 // 登録して読み直す
 const saved=await p.evaluate(()=>{ const d=__debug; const s=document.getElementById('f-name'); s.value='減耗テスト'; s.dispatchEvent(new Event('input',{bubbles:true})); return true; });
 // 材料名コピー
 await p.evaluate(()=>{ __debug.state.products.forEach((x,i)=>{ if(x.batch&&x.batch.ingredients&&x.batch.ingredients.length===0) x.batch.ingredients=[{name:'テスト砂糖',qty:1,unit:'g'}]; }); });
 await p.click('#btn-copy-names'); await p.waitForTimeout(300);
 console.log('コピー カテゴリ:', await p.evaluate(()=>[...document.querySelectorAll('#cn-cats .cn-chip')].map(b=>b.innerText.replace(/\n/g,'')+(b.classList.contains('on')?'*':'')).join(' ')));
 console.log('  商品:', await p.evaluate(()=>[...document.querySelectorAll('#cn-prods .cn-chip')].map(b=>b.innerText.replace(/\n/g,'')).join(' ')||'(なし)'), '|', await p.evaluate(()=>document.getElementById('cn-list').innerText.slice(0,30)));
 await p.evaluate(()=>document.querySelectorAll('#cn-cats .cn-chip')[0].click()); await p.waitForTimeout(150);
 console.log('  1つめのカテゴリ→商品:', await p.evaluate(()=>[...document.querySelectorAll('#cn-prods .cn-chip')].map(b=>b.innerText.replace(/\n/g,'')).join(' ')));
 await p.evaluate(()=>document.querySelectorAll('#cn-prods .cn-chip')[0].click()); await p.waitForTimeout(150);
 console.log('  商品を選ぶ→材料:', await p.evaluate(()=>document.getElementById('cn-list').innerText.replace(/\n+/g,' ').slice(0,80)));
 await p.screenshot({path:SP+'v139_cn_'+vp.width+'.png'});
 await check(p,'材料名コピー');
 const n0=await p.evaluate(()=>document.querySelectorAll('#ing-body tr').length);
 await p.click('#cn-ok'); await p.waitForTimeout(200);
 console.log('  コピーした行数:', n0, '→', await p.evaluate(()=>document.querySelectorAll('#ing-body tr').length));
 await b.close();
 // 工程タブ
 { const {b,p,errs}=await open({viewport:vp});
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 { const f0=p.frames().find(f=>f!==p.mainFrame()); await tab(f0,'商品'); await p.waitForTimeout(300); await f0.evaluate(()=>{ document.querySelector('.pcardhead').click(); }); await p.waitForTimeout(300); await f0.evaluate(()=>{ [...document.querySelectorAll('.pbody .chipbtn')][0].click(); }); await p.waitForTimeout(1500); }
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); v.procs=Array.from({length:16},(_,i)=>({id:'k'+i,label:'工程'+(i+1),days:{},post:false})); st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 let fr=null; for(const f of p.frames()){ if(f===p.mainFrame()) continue; try{ if(await f.evaluate(()=>!!document.querySelector('nav.tabs'))) fr=f; }catch(e){} }
 await tab(fr,'工程'); await p.waitForTimeout(500);
 console.log('工程タブ いちばん上:', await fr.evaluate(()=>{ const sec=document.querySelector('.proccard').closest('section'); const ab=sec.querySelector('.addbox'); const first=sec.querySelector('.proccard'); return (ab.compareDocumentPosition(first)&Node.DOCUMENT_POSITION_FOLLOWING?'追加が上':'追加が下')+' / '+ab.innerText.replace(/\n/g,' '); }));
 // つかんで下のはしへ → 自分でスクロール
 const fb=await (await fr.frameElement()).boundingBox();
 const g=await fr.evaluate(()=>{ const r=document.querySelectorAll('.grip')[1].getBoundingClientRect(); const d=document.querySelectorAll('.dragitem')[1].getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,h:innerHeight,c:Math.round(d.top+d.height/2-(r.top+r.height/2)),rh:Math.round(d.height)}; });
 await p.mouse.move(fb.x+g.x,fb.y+g.y); await p.mouse.down(); await p.waitForTimeout(100);
 const sy0=await fr.evaluate(()=>scrollY);
 await p.mouse.move(fb.x+g.x,fb.y+g.h-20,{steps:8}); await p.waitForTimeout(800);
 const sy1=await fr.evaluate(()=>scrollY);
 const pos=await fr.evaluate(()=>{ const d=document.querySelector('.dragitem.dragging'); const r=d.getBoundingClientRect(); return Math.round(r.top+r.height/2); });
 await p.mouse.up(); await p.waitForTimeout(400);
 console.log('はしでスクロール:', sy0,'→',sy1, ' つかんだ行の真ん中', pos, '指', Math.round(g.h-20),'ずれ(はじめ)',g.c,'行の高さ',g.rh, ' 並び:', await p.evaluate(()=>JSON.parse(__debug.state.blockworkValue).procs.map(x=>x.label.replace('工程','')).join(',')));
 await check(fr,'工程');
 errs.length&&console.log('errors', errs); await b.close(); } }
})();
