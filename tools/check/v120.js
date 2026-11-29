// ver.120：季節ものの在庫：売り始めの前倒し（◯日前）に入っていれば、並べる月の前でも数える
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
(async()=>{
 for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp});
 console.log('=== ',vp.width);
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 let fr = p.frames().find(f=>f!==p.mainFrame());
 await fr.evaluate(()=>{ [...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()==='商品').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ document.querySelector('.pcardhead').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ [...document.querySelectorAll('.pbody .chipbtn')][0].click(); }); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); const s1=v.staff[0].id; const k=v.procs[0].id;
   const now=new Date(), m=now.getMonth()+1, nm=m%12+1, far=(m+5)%12+1;
   const mk=(id,name,months,sb,stock)=>({id,name,code:'',category:'焼き菓子',unit:'袋',yieldBase:6,multis:[1],maxMulti:1,stock,safety:6,active:true,status:'season',procOrder:[k],procs:{[k]:{[s1]:{setup:5,per:10}}},season:{months,startBefore:sb,stopBefore:0},uses:[],dow:{0:2,1:2,2:2,3:2,4:2,5:2,6:2}});
   const daysToEnd=new Date(now.getFullYear(),now.getMonth()+1,0).getDate()-now.getDate()+1;
   v.products=[mk('a','ショコラノア（来月から・前倒し '+(daysToEnd+1)+'日）',[nm],daysToEnd+1,0), mk('b','来月から・前倒しなし',[nm],0,0), mk('c','ずっと先・在庫あり',[far],0,12)];
   st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2500);
 fr = p.frames().find(f=>f!==p.mainFrame());
 await fr.evaluate(()=>{ [...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()==='在庫').click(); }); await p.waitForTimeout(500);
 console.log(await fr.evaluate(()=>[...document.querySelectorAll('.stockrow')].map(r=>r.querySelector('.sname').textContent+' → '+(r.classList.contains('offseason')?'並べない（数えなくてよい）':'数える')+(r.querySelector('.stin input')?'・欄あり':'')).join('\n')));
 await check(fr,'在庫');
 console.log('errors', errs); await b.close(); }
})();
