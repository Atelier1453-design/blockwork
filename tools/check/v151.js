// ver.151：材料の「数え方」（袋・箱・本など）。編集の小窓で選べる・まとめて変更でも変えられる・棚卸しは「□ 袋（450g）＋ □ g（ばら）」
const {open}=require('./setup.js');const {check}=require('./ovf.js');
(async()=>{let bad=0;const ng=(c,m)=>{if(!c){bad++;console.log('NG',m);}};
for(const vp of [{width:1180,height:820},{width:820,height:1180}]){
 const w=vp.width;const {b,p,errs}=await open({viewport:vp,hasTouch:true});console.log('=== ',w);
 await p.evaluate(()=>{const st=window.__debug.state;
  st.materials=st.materials.concat([{id:'mb1',name:'発酵バター',unit:'g',qty:450,price:1200,unitPrice:1200/450,category:'乳製品',kind:'food',priceUpdatedAt:'2026-06'},
   {id:'mb2',name:'化粧箱',unit:'個',qty:1,price:80,unitPrice:80,category:'箱',kind:'supply',priceUpdatedAt:'2026-06'},
   {id:'mb4',name:'薄力粉（業務用）',unit:'g',qty:25000,price:6000,unitPrice:6000/25000,category:'粉類',kind:'food',buyUnit:'袋',priceUpdatedAt:'2026-06'},
   {id:'mb3',name:'ラッピング袋',unit:'枚',qty:100,price:800,unitPrice:8,category:'袋',kind:'supply',priceUpdatedAt:'2026-06'}]);st.stocktakes={};});
 // 編集の小窓：チップで「袋」→ 1袋 ＝ 450g
 await p.evaluate(()=>window.__debug.openMaterialModal?0:0);
 await p.click('.nav button[data-view="materials"]');await p.waitForTimeout(500);
 await p.evaluate(()=>document.querySelector('tr[data-id="mb1"] .mat-edit-btn').click());await p.waitForTimeout(500);
 console.log('開いた', await p.evaluate(()=>document.getElementById('mm-name').value));
 await p.locator('#mm-buyunit-chips .tag-chip',{hasText:'袋'}).first().click();await p.waitForTimeout(200);
 const eq=await p.evaluate(()=>({v:document.getElementById('mm-buyunit').value,eq:document.getElementById('mm-buyunit-eq').textContent,on:document.querySelector('#mm-buyunit-chips .tag-chip.on')?.textContent}));
 console.log(JSON.stringify(eq));ng(eq.v==='袋'&&eq.eq==='1袋 ＝ 450g'&&eq.on==='袋','チップで選ぶ');
 await check(p,'材料の編集 '+w);
 await p.click('#mm-save');await p.waitForTimeout(600);
 ng(await p.evaluate(()=>window.__debug.state.materials.find(x=>x.id==='mb1').buyUnit==='袋'),'保存');
 // まとめて変更：化粧箱とラッピング袋に「箱」
 await p.evaluate(()=>{['mb2','mb3'].forEach(id=>{const c=document.querySelector('.mat-pick[data-id="'+id+'"]');if(c&&!c.checked)c.click();});});await p.waitForTimeout(300);
 await p.selectOption('#mat-bulk-buyunit','箱');await p.click('#mat-bulk-apply');await p.waitForTimeout(500);
 const bu=await p.evaluate(()=>['mb2','mb3'].map(id=>window.__debug.state.materials.find(x=>x.id===id).buyUnit));console.log('まとめて',bu);ng(bu.join()==='箱,箱','まとめて変更');
 // 棚卸しの表示
 await p.evaluate(()=>document.getElementById('btn-open-stocktake').click());await p.waitForTimeout(500);
 const rows={};for(const t of ['food','sup']){await p.evaluate(t=>[...document.querySelectorAll('#st-tabs .st-tab')].find(x=>x.dataset.tab===t).click(),t);await p.click('#st-open-all');await p.waitForTimeout(300);
  Object.assign(rows,await p.evaluate(()=>{const o={};document.querySelectorAll('.st-row').forEach(r=>{o[r.dataset.key]={in:r.querySelector('.st-in').textContent,cost:r.querySelector('.st-cost').textContent};});return o;}));}
 const r=['mb1','mb2','mb3','mb4'].map(k=>rows['m:'+k]);
 console.log(JSON.stringify(r));
 ng(r[0].in==='袋（450g） ＋ g（ばら）'&&r[0].cost.startsWith('1袋 450g'),'バター：袋');
 ng(r[1].in==='箱'&&r[1].cost.startsWith('¥80 / 箱'),'化粧箱：1つ分が1単位');
 ng(r[2].in==='箱（100枚） ＋ 枚（ばら）','袋：箱（100枚）');
 ng(r[3].in==='袋（25kg） ＋ g（ばら）'&&r[3].cost.startsWith('1袋 25kg'),'粉：25kg');
 await check(p,'棚卸し '+w);
 if(errs.length){bad++;console.log('errors',errs);}await b.close();}
 console.log(bad?'★ NG':'★ v151 OK');process.exit(bad?1:0)})();
