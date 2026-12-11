// ver.132：原材料マスタの栄養成分を食品成分表から入れる（材料の編集・まとめて入れる）
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
const NAMES=['薄力粉（ドルチェ）','強力粉','無塩バター','発酵バター','バター','グラニュー糖','粉糖','きび砂糖','全卵','卵黄','卵白','牛乳','生クリーム 35%','アーモンドプードル','ココアパウダー','ビターチョコレート 66%','ホワイトチョコ','コーンスターチ','ベーキングパウダー','ゲランドの塩','はちみつ','クリームチーズ','くるみ','ラム酒','抹茶','いちごジャム','バニラビーンズ','フランボワーズピューレ','米粉','オートミール'];
(async()=>{
 const {b,p,errs}=await open({viewport:{width:1180,height:820}});
 const g=await p.evaluate(N=>N.map(n=>{const r=__debug.nutriGuess(n,'',3); return n+' → '+(r.length?r.map(x=>x.it.short+'('+x.sc.toFixed(1)+')').join(' ／ '):'（なし）');}),NAMES);
 console.log(g.join('\n'));
 await b.close();
 for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
  const {b,p,errs}=await open({viewport:vp});
  console.log('=== ',vp.width);
  await p.evaluate(N=>{ const st=__debug.state; st.materials=N.map((n,i)=>({id:'m'+i,name:n,kind:'food',qty:1000,unit:'g',price:1000,unitPrice:1,category:i<10?'粉・砂糖・卵':'乳製品など',supplier:'A'})); st.materials.push({id:'mx',name:'上白糖',kind:'food',qty:1000,unit:'g',price:300,unitPrice:.3,category:'粉・砂糖・卵',nutrition:{kcal:391}});
    __debug.rebuildMaterialIndex(); __debug.rebuildMaterialCategories(); __debug.rebuildMaterialCategoryFilter(); },NAMES);
  await p.click('.nav button[data-view="materials"]'); await p.waitForTimeout(500);
  await p.click('#btn-nutri-bulk'); await p.waitForTimeout(400);
  console.log('件数:', await p.textContent('#nb-count'), '／ボタン:', await p.textContent('#nb-ok'));
  await p.screenshot({path:SP+'v132_bulk_'+vp.width+'.png'});
  await check(p,'まとめて入れる');
  // 「きび砂糖」の候補をタップ→探す→選ぶ
  const i=NAMES.indexOf('きび砂糖');
  await p.click(`.nb-row[data-i="${i}"] .nb-cur`); await p.waitForTimeout(200);
  await p.fill(`.nb-q[data-i="${i}"]`,'三温'); await p.waitForTimeout(200);
  await p.click(`.nb-row[data-i="${i}"] .nb-alt`); await p.waitForTimeout(200);
  console.log('きび砂糖の候補:', await p.textContent(`.nb-row[data-i="${i}"] .nb-cur .nc-name`), await p.isChecked(`.nb-row[data-i="${i}"] .nb-on`));
  // バニラビーンズはチェックを外す
  const j=NAMES.indexOf('バニラビーンズ');
  if (await p.isChecked(`.nb-row[data-i="${j}"] .nb-on`)) await p.click(`.nb-row[data-i="${j}"] .nb-on`);
  await check(p,'まとめて入れる（探す）');
  const okTxt=await p.textContent('#nb-ok'); await p.click('#nb-ok'); await p.waitForTimeout(400);
  const res=await p.evaluate(()=>{const ms=__debug.state.materials; const f=n=>{const m=ms.find(x=>x.name===n); return m.nutrition?JSON.stringify(m.nutrition):'なし';}; return {薄力粉:f('薄力粉（ドルチェ）'),きび砂糖:f('きび砂糖'),バニラ:f('バニラビーンズ'),上白糖:f('上白糖'), 入った:ms.filter(m=>m.nutrition&&m.nutrition.src).length};});
  console.log(okTxt,'→',JSON.stringify(res), await p.textContent('#toast'));
  // 材料の編集で選ぶ
  await p.evaluate(()=>{ const m=__debug.state.materials.find(x=>x.name==='バニラビーンズ'); m.name='全粒粉'; __debug.rebuildMaterialIndex(); __debug.renderMaterialTable(); });
  await p.evaluate(()=>{ [...document.querySelectorAll('#mat-body tr')].find(t=>t.textContent.includes('全粒粉')).querySelector('td').click(); }); await p.waitForTimeout(500);
  const opened=await p.evaluate(()=>!document.getElementById('material-modal-backdrop').hidden);
  if(!opened){ await p.evaluate(()=>{ const tr=[...document.querySelectorAll('#mat-body tr')].find(t=>t.textContent.includes('全粒粉')); (tr.querySelector('.btn-edit,button')||tr).click(); }); await p.waitForTimeout(500); }
  console.log('小窓:', await p.evaluate(()=>!document.getElementById('material-modal-backdrop').hidden), '見出し:', await p.textContent('#mm-nutri-head'));
  console.log('候補:', await p.evaluate(()=>[...document.querySelectorAll('#mm-nutri-cands .nc-name')].map(x=>x.textContent).join(' ／ ')));
  await p.click('#mm-nutri-cands .nutri-cand'); await p.waitForTimeout(200);
  console.log('入った:', await p.evaluate(()=>['kcal','protein','fat','carb','salt'].map(k=>document.getElementById('mm-nutri-'+k).value).join(',')), '／', await p.textContent('#mm-nutri-src'));
  await p.locator('#mm-nutri-q').scrollIntoViewIfNeeded();
  await p.screenshot({path:SP+'v132_modal_'+vp.width+'.png'});
  await check(p,'材料の編集');
  await p.fill('#mm-nutri-fat','9'); await p.dispatchEvent('#mm-nutri-fat','change'); await p.waitForTimeout(100);
  console.log('手で直す:', await p.textContent('#mm-nutri-src'));
  await p.fill('#mm-nutri-q','ばたー 食塩不使用'); await p.waitForTimeout(200);
  console.log('探す:', await p.textContent('#mm-nutri-head'), await p.evaluate(()=>[...document.querySelectorAll('#mm-nutri-cands .nc-name')].map(x=>x.textContent).slice(0,3).join(' ／ ')));
  await p.click('#mm-nutri-cands .nutri-cand'); await p.click('#mm-save'); await p.waitForTimeout(500);
  console.log('保存:', await p.evaluate(()=>JSON.stringify(__debug.state.materials.find(x=>x.name==='全粒粉').nutrition)));
  console.log('errors', errs); await b.close(); }
})();
