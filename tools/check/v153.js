// ver.153：棚卸しの「棚卸ししない」→「在庫はありますか？」（あるけど数えない／無いので品目を削除する）→ 削除はもう一度聞く。商品に使っていればその名前を出す
const {open}=require('./setup.js');const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
(async()=>{let bad=0;const ng=(c,m)=>{if(!c){bad++;console.log('NG',m);}};
for(const vp of [{width:1180,height:820},{width:820,height:1180}]){
 const w=vp.width;const {b,p,errs}=await open({viewport:vp,hasTouch:true});console.log('=== ',w);
 await p.evaluate(()=>{const st=window.__debug.state;
  st.materials=st.materials.concat([{id:'mz1',name:'使っていない粉',unit:'g',qty:1000,price:500,unitPrice:.5,category:'粉類',kind:'food',priceUpdatedAt:'2025-03'},
   {id:'mz2',name:'数えない粉',unit:'g',qty:1000,price:500,unitPrice:.5,category:'粉類',kind:'food',priceUpdatedAt:'2025-03'}]);
  st.stocktakes={'2025':{date:'2025-12-31',locked:true,counts:{'m:mz1':{loose:100}},prices:{},skip:{}}};});
 await p.evaluate(()=>document.getElementById('btn-open-stocktake').click());await p.waitForTimeout(500);
 await p.evaluate(()=>[...document.querySelectorAll('#st-tabs .st-tab')].find(x=>x.dataset.tab==='food').click());await p.click('#st-open-all');await p.waitForTimeout(300);
 const row=id=>p.locator('.st-row[data-key="m:'+id+'"]');
 const M=()=>p.evaluate(()=>{const bd=document.getElementById('confirm-modal-backdrop');const bs=[...bd.querySelectorAll('.modal-actions .btn')].filter(x=>!x.hidden).map(x=>({t:x.textContent,top:Math.round(x.getBoundingClientRect().top)}));
   return {open:!bd.hidden,msg:document.getElementById('confirm-modal-message').textContent,btns:bs.sort((a,b)=>a.top-b.top).map(x=>x.t),rows:new Set(bs.map(x=>x.top)).size};});
 // 1) あるけど数えない
 await row('mz2').locator('button.st-sk').click();await p.waitForTimeout(300);
 let m=await M();console.log(JSON.stringify(m));
 ng(m.open&&m.msg==='「数えない粉」の在庫はありますか？'&&m.btns.join()==='あるけど数えない,無いので品目を削除する,キャンセル'&&m.rows===3,'問いかけ（縦に並ぶ）');
 await p.screenshot({path:SP+'q1_'+w+'.png'});if(!(await check(p,'在庫はありますか '+w)))bad++;
 await p.click('#confirm-modal-ok');await p.waitForTimeout(300);
 ng(await row('mz2').evaluate(r=>r.classList.contains('skipped')),'あるけど数えない → 棚卸ししない');
 // 2) 使っていない材料を削除（前の年に数が入っている）
 await row('mz1').locator('button.st-sk').click();await p.waitForTimeout(300);
 await p.click('#confirm-modal-alt');await p.waitForTimeout(300);
 m=await M();console.log(JSON.stringify(m));
 ng(m.open&&m.msg.startsWith('「使っていない粉」を原材料マスタから削除しますか？')&&m.msg.includes('2025年の棚卸しに数が入っています')&&m.btns.includes('削除する'),'削除の確認');
 await p.click('#confirm-modal-ok');await p.waitForTimeout(400);
 ng(await p.evaluate(()=>!window.__debug.state.materials.some(x=>x.id==='mz1')&&!document.querySelector('.st-row[data-key="m:mz1"]')),'削除した');
 // 3) 商品に使っている材料（薄力粉）：名前が出る・キャンセルなら残る
 await row('m_薄力粉').locator('button.st-sk').click();await p.waitForTimeout(300);
 await p.click('#confirm-modal-alt');await p.waitForTimeout(300);
 m=await M();console.log(m.msg.slice(0,80));
 ng(m.msg.includes('次の商品に使っています。\n・クッキー0\n')&&m.msg.includes('ほか22品'),'使っている商品の名前');
 await p.screenshot({path:SP+'q2_'+w+'.png'});if(!(await check(p,'使っています '+w)))bad++;
 await p.click('#confirm-modal-cancel');await p.waitForTimeout(300);
 ng(await p.evaluate(()=>window.__debug.state.materials.some(x=>x.id==='m_薄力粉')&&!document.querySelector('.st-row[data-key="m:m_薄力粉"]').classList.contains('skipped')),'キャンセルで残る');
 // 4) 商品の「棚卸ししない」は聞かずにすぐ
 await p.evaluate(()=>[...document.querySelectorAll('#st-tabs .st-tab')].find(x=>x.dataset.tab==='prod').click());await p.waitForTimeout(300);
 await p.locator('#st-list .st-row button.st-sk').first().click();await p.waitForTimeout(300);
 ng(await p.evaluate(()=>document.getElementById('confirm-modal-backdrop').hidden&&!!document.querySelector('#st-list .st-row.skipped')),'商品はそのまま');
 if(errs.length){bad++;console.log('errors',errs);}await b.close();}
 console.log(bad?'★ NG':'★ v153 OK');process.exit(bad?1:0)})();
