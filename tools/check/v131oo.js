// ver.131：注文だけの日（ケーキだけの日）。焼き菓子はその日に作らず前の営業日までに。注文のケーキと仕掛品は作る
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
const tab=async(fr,t)=>{ const f=t=>fr.evaluate(t=>{ const b=[...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()===t); b&&b.click(); return !!b; },t); if(!(await f(t))){ await f('設定'); await new Promise(r=>setTimeout(r,200)); await f(t); } };
(async()=>{
 for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp});
 console.log('=== ',vp.width);
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 let fr = p.frames().find(f=>f!==p.mainFrame());
 await tab(fr,'商品'); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ document.querySelector('.pcardhead').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ [...document.querySelectorAll('.pbody .chipbtn')][0].click(); }); await p.waitForTimeout(1500);
 const setup=async(OO)=>{ await p.evaluate((OO)=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); const s1=v.staff[0].id; const k=v.procs[0].id;
   const mk=(id,name,cat,o)=>Object.assign({id,name,code:id,category:cat,unit:'袋',yieldBase:6,multis:[1,2],maxMulti:2,stock:12,stockMark:{k:'num',d:'2026-12-14'},safety:6,active:true,status:'sale',procOrder:[k],procs:{[k]:{[s1]:{setup:5,per:10}}},season:{months:[]},uses:[],dow:{0:3,1:3,2:3,3:3,4:3,5:3,6:3}},o||{});
   v.categories=['焼き菓子','ケーキ・タルト','仕掛品']; v.products=[];
   for(let i=0;i<4;i++) v.products.push(mk('c'+i,'クッキー'+(i+1),'焼き菓子'));
   v.products.push(mk('star','星チョコ','仕掛品',{stock:0,unit:'個',yieldBase:40,dow:{},safety:0,season:{months:[12]}}));
   v.products.push(mk('cake','クリスマスケーキ','ケーキ・タルト',{stock:0,unit:'台',yieldBase:6,multis:[1,2,3,4,5],maxMulti:5,status:'order',dow:{},safety:0,uses:[{pid:'star',qty:1,per:'unit'}]}));
   v.closedDays=[]; v.closedDates=[]; v.openDates=[]; v.lockedDays={}; v.madeLog={}; v.moves={};
   v.startMode='date'; v.startDate='2026-12-14'; v.range=14;
   v.events=[{id:'e1',name:'ケーキの注文',kind:'deco',date:'2026-12-24',time:'10:00',items:[{productId:'cake',qty:30}]}];
   v.orderOnlyDates=OO; st.blockworkValue=JSON.stringify(v); },OO);
   await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2500); fr = p.frames().find(f=>f!==p.mainFrame()); };
 const summary=()=>fr.evaluate(()=>{ const v=JSON.parse(window.parent.__debug.state.blockworkValue); const P=window.__bwQe(v);
   return P.map(d=>d.date.slice(5)+':'+(d.closed?'休':'')+d.tasks.filter(t=>!t.cancelled).map(t=>t.name.replace('クッキー','c').replace('クリスマスケーキ','ケーキ').replace('星チョコ','星')+'×'+t.multi).join(',')+(d.shortage.length?' 欠品['+d.shortage.map(x=>x.name.replace('クッキー','c')+x.qty).join(',')+']':'')).join(' | '); });
 if (vp.width===1180) {
   await setup([]); console.log('注文だけの日なし:\n', await summary());
 }
 await setup(['2026-12-23','2026-12-24','2026-12-25']); if (vp.width===1180) console.log('23〜25日を注文だけ:\n', await summary());
 // 計画の見出し
 await tab(fr,'計画'); await p.waitForTimeout(800);
 console.log('見出し:', await fr.evaluate(()=>[...document.querySelectorAll('.days>article.day')].filter(a=>/^2026-12-2[2-6]/.test(a.dataset.date)).map(a=>a.querySelector('.dh1').innerText.replace(/\s+/g,' ')).join(' / ')));
 await check(fr,'計画');
 // 休みタブ
 await tab(fr,'休み'); await p.waitForTimeout(500);
 await fr.evaluate(()=>{ [...document.querySelectorAll('.prefbtn')].find(b=>b.textContent==='焼き菓子を作らない日').click(); }); await p.waitForTimeout(300);
 console.log('説明:', await fr.evaluate(()=>document.querySelector('.brkrow + p.lead').innerText.slice(0,30)));
 // 12/26 をタップで付ける→もう一度で外す
 const tap=()=>fr.evaluate(()=>{ const box=[...document.querySelectorAll('.calbox')].find(x=>x.querySelector('h5').textContent.includes('12月')); [...box.querySelectorAll('button.cal')].find(x=>x.querySelector('.caln').textContent==='26').click(); });
 const st=()=>p.evaluate(()=>JSON.parse(__debug.state.blockworkValue).orderOnlyDates.join(','));
 await tap(); await p.waitForTimeout(300); console.log('26をタップ:', await st());
 const cell=await fr.evaluate(()=>{ const box=[...document.querySelectorAll('.calbox')].find(x=>x.querySelector('h5').textContent.includes('12月')); const c=[...box.querySelectorAll('button.cal')].find(x=>x.querySelector('.caln').textContent==='24'); const m=c.querySelector('.calmark.oo'); const r=c.getBoundingClientRect(), q=m.getBoundingClientRect(); return {txt:m.textContent, inside:q.left>=r.left-0.5&&q.right<=r.right+0.5}; });
 console.log('24日のマス:', JSON.stringify(cell));
 await tap(); await p.waitForTimeout(300); console.log('もう一度:', await st());
 console.log('年:', await fr.evaluate(()=>document.querySelector('.ytsub').innerText));
 await fr.evaluate(()=>{ const box=[...document.querySelectorAll('.calbox')].find(x=>x.querySelector('h5').textContent.includes('12月')); box.scrollIntoView(); });
 await p.waitForTimeout(200);
 await fr.locator('.calbox').filter({hasText:'12月'}).first().screenshot({path:SP+'v131_cal_'+vp.width+'.png'});
 await check(fr,'休み');
 console.log('errors', errs); await b.close(); }
})();
