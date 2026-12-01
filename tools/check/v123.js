// ver.123：仕掛品の「作る理由」：使う商品に足りないとき（前の日までに作る）の文
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
(async()=>{ for (const qty of [15,2]) {
 const {b,p,errs}=await open({});
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 let fr = p.frames().find(f=>f!==p.mainFrame());
 await fr.evaluate(()=>{ [...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()==='商品').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ document.querySelector('.pcardhead').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ [...document.querySelectorAll('.pbody .chipbtn')][0].click(); }); await p.waitForTimeout(1500);
 await p.evaluate((qty)=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); const s1=v.staff[0].id; const k=v.procs[0].id;
   const TD=(d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(new Date());
   const mk=(id,name,o)=>Object.assign({id,name,code:id,category:'焼き菓子',unit:'個',yieldBase:12,multis:[1],maxMulti:1,stock:0,stockMark:{k:'num',d:TD},safety:6,active:true,status:'sale',procOrder:[k],procs:{[k]:{[s1]:{setup:10,per:20}}},season:{months:[]},uses:[],dow:{0:4,1:4,2:4,3:4,4:4,5:4,6:4}},o||{});
   v.categories=['焼き菓子','仕掛品'];
   v.products=[mk('w','ナッツの生地',{category:'仕掛品',stock:89,safety:0,unit:'g',dow:{}}), mk('x','ナッツのクッキー',{uses:[{pid:'w',qty,per:'unit'}]})];
   v.lockedDays={}; v.moves={}; v.range=7; v.startMode='today';
   st.blockworkValue=JSON.stringify(v); },qty);
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2500);
 fr = p.frames().find(f=>f!==p.mainFrame());
 await fr.evaluate(()=>document.querySelectorAll('.day')[0].querySelector('.dayopen').click()); await p.waitForTimeout(400);
 const chips=await fr.evaluate(()=>[...document.querySelectorAll('.day')[0].querySelectorAll('.procview .spchip')].map(x=>x.textContent));
 console.log('1個に',qty,'g使う（必要',qty*12,'g・在庫89g）: 今日のチップ',chips.join(' / '));
 const c=fr.locator('.day').first().locator('.procview .spchip').filter({hasText:'ナッツの生地'});
 if(await c.count()){ await c.first().click(); await p.waitForTimeout(400);
   console.log(await fr.evaluate(()=>{const t=document.body.innerText; const i=t.indexOf('作る理由'); return t.slice(i,i+160).replace(/\n/g,' ');})); }
 console.log('errors',errs); await b.close(); } })();
