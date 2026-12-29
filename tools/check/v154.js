// ver.154：行事（季節）のチップを原材料にも。材料の編集でいつも出る・保存できる・まとめて変更でも足せる・行事の画面に「この行事の原材料」
const {open}=require('./setup.js');const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
(async()=>{let bad=0;const ng=(c,m)=>{if(!c){bad++;console.log('NG',m);}};
for(const vp of [{width:1180,height:820},{width:820,height:1180}]){
 const w=vp.width;const {b,p,errs}=await open({viewport:vp,hasTouch:true});console.log('=== ',w);
 await p.evaluate(()=>{const st=window.__debug.state;
  st.materials=st.materials.concat([{id:'me1',name:'栗の甘露煮',unit:'g',qty:500,price:1500,unitPrice:3,category:'果物',kind:'food',priceUpdatedAt:'2026-06'},
   {id:'me2',name:'いちごパウダー',unit:'g',qty:100,price:800,unitPrice:8,category:'果物',kind:'food',priceUpdatedAt:'2026-06'}]);});
 await p.click('.nav button[data-view="materials"]');await p.waitForTimeout(400);
 await p.evaluate(()=>document.querySelector('tr[data-id="me1"] .mat-edit-btn').click());await p.waitForTimeout(500);
 const vis=await p.evaluate(()=>{const l=document.getElementById('mm-ev-list');return {shown:!!l.offsetParent,chips:[...l.querySelectorAll('.tag-chip')].map(c=>c.textContent)};});
 console.log(JSON.stringify(vis).slice(0,200));ng(vis.shown&&vis.chips.includes('通年')&&vis.chips.length>3,'原材料にも行事のチップ');
 const ev=vis.chips.find(c=>c!=='通年');
 await p.locator('#mm-ev-list .tag-chip',{hasText:ev}).first().click();
 await p.evaluate(()=>document.getElementById('mm-ev-list').scrollIntoView({block:'center'}));await p.waitForTimeout(200);
 await p.screenshot({path:SP+'ev_'+w+'.png'});if(!(await check(p,'材料の編集 '+w)))bad++;
 await p.click('#mm-save');await p.waitForTimeout(600);
 const g1=await p.evaluate(()=>window.__debug.state.materials.find(x=>x.id==='me1').giftEvents);console.log('保存',g1);ng(Array.isArray(g1)&&g1.includes(ev),'保存');
 // まとめて変更で原材料に行事を足す
 await p.evaluate(()=>{const c=document.querySelector('.mat-pick[data-id="me2"]');c&&!c.checked&&c.click();});await p.waitForTimeout(300);
 await p.selectOption('#mat-bulk-event',ev);await p.click('#mat-bulk-apply');await p.waitForTimeout(500);
 const g2=await p.evaluate(()=>{const m=window.__debug.state.materials.find(x=>x.id==='me2');return {e:m.giftEvents,gu:!!m.giftUse};});console.log('まとめて',JSON.stringify(g2));ng(g2.e&&g2.e.includes(ev)&&!g2.gu,'まとめて変更（原材料はギフト用にしない）');
 // 行事の画面
 const okEv=await p.evaluate(ev=>{const c=window.__debug.state.eventCal;if(!c||!c.events)return null;const e=c.events.find(x=>(x.tag||x.name)===ev&&x.kind!=='day');return e?e.id:null;},ev);
 if(okEv){await p.click('.nav button[data-view="events"]');await p.waitForTimeout(400);
  await p.evaluate(id=>{const r=document.querySelector('[data-ev="'+id+'"]');r&&r.click();},okEv);await p.waitForTimeout(500);
  const t=await p.evaluate(()=>document.body.innerText);const ok=t.includes('この行事の原材料')&&t.includes('栗の甘露煮')&&t.includes('いちごパウダー');console.log('行事の画面',ok);ng(ok,'行事の画面に原材料');
  await p.screenshot({path:SP+'evd_'+w+'.png'});if(!(await check(p,'行事の画面 '+w)))bad++;}
 else console.log('（行事カレンダーに',ev,'がないので行事の画面は見ない）');
 if(errs.length){bad++;console.log('errors',errs);}await b.close();}
 console.log(bad?'★ NG':'★ v154 OK');process.exit(bad?1:0)})();
