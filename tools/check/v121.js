// ver.121：在庫・商品タブのカテゴリへ飛ぶ一覧／できた数を入れたら仕掛品も減る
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
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); const s1=v.staff[0].id; const kp=(v.procs.find(x=>x.label.indexOf('袋詰')>=0)||v.procs[0]).id; const k=kp;
   const TD=(d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(new Date());
   const cats=['焼き菓子','クッキー缶のなかみ','ケーキ・タルト','仕掛品','ギフト','季節のもの','パウンドケーキ'];
   v.categories=cats; v.products=[];
   const mk=(id,name,cat,o)=>Object.assign({id,name,code:id,category:cat,unit:'袋',yieldBase:6,multis:[1],maxMulti:1,stock:5,stockMark:{k:'num',d:TD},safety:6,active:true,status:'sale',procOrder:[k],procs:{[k]:{[s1]:{setup:5,per:10}}},season:{months:[]},uses:[],dow:{0:2,1:2,2:2,3:2,4:2,5:2,6:2}},o||{});
   cats.forEach((c,ci)=>{ for(let i=0;i<6;i++) v.products.push(mk('p'+ci+'_'+i,c+'の商品'+(i+1),c)); });
   v.products.push(mk('w','ナッツの生地（仕掛品）','仕掛品',{stock:30,unit:'g',status:'sale'}));
   v.products.push(mk('x','ナッツのクッキー','焼き菓子',{stock:4,uses:[{pid:'w',qty:2}]}));
   v.closedDays=[]; v.closedDates=[]; v.lockedDays={[TD]:[{pid:'x',multi:1,made:6,seq:[k]}]}; v.madeLog={};
   st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2500);
 fr = p.frames().find(f=>f!==p.mainFrame());
 for (const tab of ['在庫','商品']) {
   await fr.evaluate(t=>{ [...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()===t).click(); },tab); await p.waitForTimeout(500);
   const btns=await fr.evaluate(()=>[...document.querySelectorAll('.catjump .catjumpbtn')].map(b=>b.textContent));
   const rows=await fr.evaluate(()=>{ const bs=[...document.querySelectorAll('.catjump .catjumpbtn')]; return [...new Set(bs.map(b=>Math.round(b.getBoundingClientRect().top)))].length; });
   const above=await fr.evaluate(()=>{ const j=document.querySelector('.catjump'), d=document.querySelector('details.catgroup'); return j.getBoundingClientRect().bottom<=d.getBoundingClientRect().top; });
   console.log(tab,'一覧:',btns.join('｜'),' 行数',rows,' 一番上の帯より上',above);
   // たたんでから飛ぶ
   await fr.evaluate(()=>{ const d=[...document.querySelectorAll('details.catgroup')].find(x=>x.dataset.cat==='ギフト'); if(d.open) d.querySelector('summary').click(); });
   await p.waitForTimeout(300); await fr.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(200);
   const before=await fr.evaluate(()=>[...document.querySelectorAll('details.catgroup')].find(x=>x.dataset.cat==='ギフト').open);
   await fr.evaluate(()=>[...document.querySelectorAll('.catjumpbtn')].find(b=>b.textContent==='ギフト').click()); await p.waitForTimeout(1200);
   const after=await fr.evaluate(()=>{ const d=[...document.querySelectorAll('details.catgroup')].find(x=>x.dataset.cat==='ギフト'); return {open:d.open, top:Math.round(d.getBoundingClientRect().top), tabsBottom:Math.round(document.querySelector('nav.tabs').getBoundingClientRect().bottom)}; });
   console.log(tab,'ギフト：飛ぶ前 開いて',before,'→ 飛んだあと',JSON.stringify(after));
   // 描き直しても開いたまま
   await fr.evaluate(t=>{ [...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()==='計画').click(); },tab); await p.waitForTimeout(300);
   await fr.evaluate(t=>{ [...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()===t).click(); },tab); await p.waitForTimeout(400);
   console.log(tab,'タブを移って戻っても開いたまま', await fr.evaluate(()=>[...document.querySelectorAll('details.catgroup')].find(x=>x.dataset.cat==='ギフト').open));
   await fr.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(200);
   if(vp.width===820) await fr.locator('.catjump').screenshot({path:'/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/v121_'+tab+'.png'});
   await check(fr,tab);
 }
 // できた数 → 仕掛品が減る
 await fr.evaluate(()=>{ [...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()==='計画').click(); }); await p.waitForTimeout(500);
 await fr.evaluate(()=>{ const d=document.querySelectorAll('.day')[0]; d.querySelector('.dayopen').click(); }); await p.waitForTimeout(500);
 const inp=fr.locator('.madebox .maderow').filter({hasText:'ナッツのクッキー'}).locator('input').first();
 await inp.click(); await inp.fill('6'); await inp.press('Enter'); await fr.evaluate(()=>document.activeElement&&document.activeElement.blur()); await p.waitForTimeout(800);
 const sv=JSON.parse(await p.evaluate(()=>__debug.state.blockworkValue));
 const S=id=>sv.products.find(x=>x.id===id).stock;
 console.log('できた数 6 → クッキー在庫', S('x'),'(4+6=10のはず)  仕掛品', S('w'),'(30-2=28のはず)  madeLog', JSON.stringify(sv.madeLog));
 await inp.click(); await inp.fill('3'); await inp.press('Enter'); await fr.evaluate(()=>document.activeElement&&document.activeElement.blur()); await p.waitForTimeout(800);
 const sv2=JSON.parse(await p.evaluate(()=>__debug.state.blockworkValue));
 console.log('3に直す → クッキー', sv2.products.find(x=>x.id==='x').stock,'(7のはず) 仕掛品', sv2.products.find(x=>x.id==='w').stock,'(29のはず)');
 console.log('errors', errs); await b.close(); }
})();
