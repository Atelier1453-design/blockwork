// ver.138：ギフトで器を選んだとき、セットの留め具・飾りを入れなかったら、わけと「入れる」を出す
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP=process.env.SP||'/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
(async()=>{
for(const c of [{n:'行事タグ',rb:{giftEvents:['クリスマス']},sl:{giftEvents:['バレンタイン'],giftRole:'deco'},set:{on:true}},{n:'◉なし',rb:{},sl:{giftRole:'deco'},set:{on:false}},{n:'ギフト用オフ',rb:{giftUse:false},sl:{giftRole:'deco',giftUse:false},set:{on:true}}]){
 for(const vp of (c.n==='行事タグ'?[{width:1180,height:820},{width:820,height:1180}]:[{width:1180,height:820}])){ const {b,p,errs}=await open({viewport:vp}); console.log('=== ',vp.width);
 await p.evaluate(c=>{ const st=__debug.state; st.materials=st.materials.filter(m=>!['bx','rb','sl','pk','bg'].includes(m.id)); const add=(id,name,price,o)=>st.materials.push(Object.assign({id,name,unit:'個',qty:10,price:price*10,unitPrice:price,category:'ギフト資材',kind:'supply',giftUse:true,priceUpdatedAt:'2026-12'},o||{}));
   add('bx','貼り箱M',150,{giftBox:{type:'box',kind:'貼り箱'}}); add('rb','赤いリボン',12,c.rb); add('sl','金のシール',5,c.sl); add('pk','紙パッキン',1,{giftRole:'cushion',unit:'g'}); add('bg','手提げ紙袋M',35,{giftRole:'carry'});
   st.materials.find(m=>m.id==='bx').giftSet={cushion:[{id:'pk',qty:15,on:true}],fastener:[{id:'rb',qty:1,on:c.set.on}],deco:[{id:'sl',qty:2,on:c.set.on}],insert:[],carry:[{id:'bg',qty:1,on:true}]};
   __debug.rebuildMaterialIndex(); },c);
 await p.click('.nav button[data-view="products"]'); await p.waitForTimeout(300);
 await p.click('[data-view="calc"]'); await p.waitForTimeout(500);
 await p.evaluate(()=>{ document.querySelector('[data-src="gift"]').click(); }); await p.waitForTimeout(300);
 await p.evaluate(()=>{ const i=document.querySelector('#pkg-body tr .row-name'); i.value='貼り箱M'; i.dispatchEvent(new Event('input',{bubbles:true})); }); await p.waitForTimeout(300);
 console.log(c.n, await p.$$eval('#pkg-body tr', a=>a.map(tr=>(tr.dataset.materialName||'(空)')+' ×'+tr.querySelector('.row-qty').value).join(' | ')), '|', await p.$eval('#pkg-boxnote', e=>e.innerText.split('入れなかったもの')[1]||'(なし)'));
 await p.evaluate(()=>document.getElementById('pkg-boxnote').scrollIntoView({block:'center'})); await p.screenshot({path:SP+'v138_'+vp.width+'.png'}); await check(p,'器のセット（'+c.n+'）');
 await p.evaluate(()=>document.querySelectorAll('#pkg-boxnote [data-skip-add]').forEach(b=>b.click())); await p.waitForTimeout(200);
 console.log('  入れる→', await p.$$eval('#pkg-body tr', a=>a.map(tr=>(tr.dataset.materialName||'(空)')+' ×'+tr.querySelector('.row-qty').value).join(' | ')), await p.$eval('#pkg-boxnote', e=>e.innerText.indexOf('入れなかった')>=0));
 console.log('エラー:', errs.length?errs:'なし'); await b.close(); } }
})();
