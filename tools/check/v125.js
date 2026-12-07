// ver.125：送るときにやる曜日を守る・今日やる・曜日に関係なくやる・作った数を足す・日を開くと上へ・あふれの色
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
(async()=>{ for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp}); console.log('=== ',vp.width);
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 let fr = p.frames().find(f=>f!==p.mainFrame());
 await fr.evaluate(()=>{ [...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()==='商品').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ document.querySelector('.pcardhead').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ [...document.querySelectorAll('.pbody .chipbtn')][0].click(); }); await p.waitForTimeout(1500);
 const info=await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); const s1=v.staff[0].id;
   const pr=re=>v.procs.find(x=>re.test(x.label)).id; const kB=pr(/焼/), kP=pr(/袋詰/), kL=pr(/ラベル/), kS=pr(/仕込/);
   v.procs.forEach(x=>{ x.days = x.id===kL?{0:1,6:1}:{}; });
   const F=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
   const nextDow=(w)=>{const d=new Date(); d.setDate(d.getDate()+1); while(d.getDay()!==w) d.setDate(d.getDate()+1); return F(d)};
   const TUE=nextDow(2), WED=nextDow(3);
   const mk=(id,name,o)=>Object.assign({id,name,code:id,category:'焼き菓子',unit:'袋',yieldBase:6,multis:[1],maxMulti:1,stock:200,stockMark:{k:'num',d:F(new Date())},safety:0,active:true,status:'sale',procOrder:[kB,kP,kL],procs:{[kB]:{[s1]:{setup:0,per:20}},[kP]:{[s1]:{setup:0,per:10}},[kL]:{[s1]:{setup:0,per:10}}},procLead:{},season:{months:[]},uses:[],dow:{}},o||{});
   v.products=[mk('a','商品A'), mk('c','カヌレ',{procAnyDay:{[kL]:1}}), mk('d','三日の商品',{procOrder:[kS,kB,kP],procs:{[kS]:{[s1]:{setup:0,per:20}},[kB]:{[s1]:{setup:0,per:20}},[kP]:{[s1]:{setup:0,per:10}}},procLead:{[kS]:2,[kB]:1}}),
     mk('w','ナッツの生地',{category:'仕掛品',stock:50,unit:'g'}), mk('x','ナッツのクッキー',{stock:4,uses:[{pid:'w',qty:2}]})];
   v.closedDays=[4]; v.closedDates=[]; v.openDates=[]; v.moves={}; v.lockedDays={}; v.rules=[]; v.range=14; v.startMode='today';
   v.manualTasks=[{id:'m1',date:TUE,pid:'a',multi:1},{id:'m2',date:WED,pid:'c',multi:1},{id:'m3',date:nextDow(5),pid:'d',multi:1}];
   st.blockworkValue=JSON.stringify(v); return {TUE,WED}; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2500);
 fr = p.frames().find(f=>f!==p.mainFrame());
 const dayIdx=async ds=>fr.evaluate(ds=>[...document.querySelectorAll('article.day')].findIndex(x=>x.dataset.date===ds),ds);
 // 商品Aを火曜で開く
 const ti=await dayIdx(info.TUE);
 await fr.evaluate(i=>document.querySelectorAll('article.day')[i].querySelector('.dayopen').click(),ti); await p.waitForTimeout(500);
 console.log('日を開いたときの上の位置:', await fr.evaluate(i=>Math.round(document.querySelectorAll('article.day')[i].getBoundingClientRect().top),ti));
 await fr.evaluate(i=>[...document.querySelectorAll('article.day')[i].querySelectorAll('.procview .spchip')].find(x=>/商品A/.test(x.textContent)).click(),ti); await p.waitForTimeout(400);
 const ST=()=>fr.evaluate(()=>[...document.querySelectorAll('.taskprocs li')].map(li=>li.querySelector('.ptag').textContent+':'+li.querySelector('.tstate').textContent).join(' / '));
 console.log('はじめ  :', await ST());
 const btn=t=>fr.evaluate(t=>[...document.querySelectorAll('.taskpanel button')].find(x=>x.textContent===t).click(),t);
 await btn('まるごと次の営業日へ'); await p.waitForTimeout(400); console.log('次へ1回:', await ST());
 await btn('まるごと次の営業日へ'); await p.waitForTimeout(400); console.log('次へ2回:', await ST());
 await btn('まるごと前の営業日へ'); await p.waitForTimeout(400); console.log('前へ1回:', await ST());
 await fr.evaluate(()=>[...document.querySelectorAll('.taskprocs li')].find(li=>/ラベル/.test(li.textContent)).querySelectorAll('.swapbtn')[0].click()); await p.waitForTimeout(400);
 console.log('ラベルを「この日にやる」:', await ST(), ' ボタン:', await fr.evaluate(()=>document.querySelector('.taskprocs .swapbtn').textContent));
 await check(fr,'計画（パネル）');
 // 閉じる
 await fr.evaluate(i=>document.querySelectorAll('article.day')[i].querySelector('.dayopen').click(),ti); await p.waitForTimeout(300);
 // 3日の商品：焼きを「この日にやる」→ 仕込みも合わせて動く
 const fi=await fr.evaluate(()=>{const a=[...document.querySelectorAll('article.day')];return a.findIndex(d=>/三日の商品/.test(d.innerText)&&!d.classList.contains('closed'))});
 await fr.evaluate(i=>document.querySelectorAll('article.day')[i].querySelector('.dayopen').click(),fi); await p.waitForTimeout(400);
 await fr.evaluate(i=>[...document.querySelectorAll('article.day')[i].querySelectorAll('.procview .spchip')].find(x=>/三日の商品/.test(x.textContent)).click(),fi); await p.waitForTimeout(400);
 console.log('三日の商品 はじめ:', await ST());
 await fr.evaluate(()=>[...document.querySelectorAll('.taskprocs li')].find(li=>/焼/.test(li.textContent)).querySelectorAll('.swapbtn')[0].click()); await p.waitForTimeout(400);
 console.log('焼きを「この日にやる」:', await ST());
 await fr.evaluate(i=>document.querySelectorAll('article.day')[i].querySelector('.dayopen').click(),fi); await p.waitForTimeout(300);
 // カヌレ：ラベルが水曜のまま
 const wi=await dayIdx(info.WED);
 await fr.evaluate(i=>document.querySelectorAll('article.day')[i].querySelector('.dayopen').click(),wi); await p.waitForTimeout(400);
 console.log('水曜のカヌレの工程:', await fr.evaluate(i=>[...document.querySelectorAll('article.day')[i].querySelectorAll('.procview .sprow')].map(r=>r.querySelector('.ptag').textContent+':'+[...r.querySelectorAll('.spchip')].filter(x=>/カヌレ/.test(x.textContent)).length).filter(x=>!/:0$/.test(x)).join(' '),wi));
 console.log('土日にカヌレが出る:', await fr.evaluate(()=>[...document.querySelectorAll('article.day')].filter(d=>/（[土日]）/.test(d.querySelector('.daylabel').textContent)).some(d=>/カヌレ/.test(d.innerText))));
 // 商品タブのボタン
 await fr.evaluate(()=>{ [...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()==='商品').click(); }); await p.waitForTimeout(400);
 await fr.evaluate(()=>[...document.querySelectorAll('.pcardhead')].find(h=>/カヌレ/.test(h.textContent)).click()); await p.waitForTimeout(400);
 console.log('商品タブ:', await fr.evaluate(()=>[...document.querySelectorAll('button')].filter(x=>/曜日に関係なく/.test(x.textContent)).map(x=>x.textContent).join(' | ')));
 await check(fr,'商品');
 // 在庫に足す
 await fr.evaluate(()=>{ [...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()==='在庫').click(); }); await p.waitForTimeout(500);
 const inp=fr.locator('.stockrow').filter({hasText:'ナッツのクッキー'}).locator('.addin input');
 await inp.click(); await inp.fill('12'); await inp.press('Enter'); await p.waitForTimeout(600);
 let sv=JSON.parse(await p.evaluate(()=>__debug.state.blockworkValue)); let S=id=>sv.products.find(x=>x.id===id).stock;
 console.log('12足す → クッキー',S('x'),'(16) 生地',S('w'),'(46)  表示:',await fr.evaluate(()=>[...document.querySelectorAll('.stockrow')].find(r=>/ナッツのクッキー/.test(r.textContent)).querySelector('.addin').innerText.replace(/\n/g,' ')));
 await fr.locator('.addundo').click(); await p.waitForTimeout(500);
 sv=JSON.parse(await p.evaluate(()=>__debug.state.blockworkValue));
 console.log('取り消す → クッキー',S('x'),'生地',S('w'));
 if(vp.width===820) await fr.locator('.stockrow').filter({hasText:'ナッツのクッキー'}).screenshot({path:'/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/v125_stock.png'});
 await check(fr,'在庫');
 console.log('errors',errs); await b.close(); } })();
