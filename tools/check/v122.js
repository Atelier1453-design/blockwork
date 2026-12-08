// ver.122：計画の作業できる時間・週の見出し・決まりのタブ・過去の日のできた数
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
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
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); const s1=v.staff[0].id; const k=(v.procs.find(x=>x.label.indexOf('袋詰')>=0)||v.procs[0]).id;
   const F=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
   const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return F(d)};
   const mk=(id,name,o)=>Object.assign({id,name,code:id,category:'焼き菓子',unit:'袋',yieldBase:6,multis:[1],maxMulti:1,stock:5,safety:6,active:true,status:'sale',procOrder:[k],procs:{[k]:{[s1]:{setup:10,per:30}}},season:{months:[]},uses:[],dow:{0:3,1:3,2:3,3:3,4:3,5:3,6:3}},o||{});
   v.products=[]; for(let i=0;i<8;i++) v.products.push(mk('p'+i,'クッキー'+(i+1),{stock:i}));
   v.products.push(mk('w','ナッツの生地','仕掛品'===''?{}:{category:'仕掛品',stock:30,unit:'g',stockMark:{k:'num',d:ago(5)}}));
   v.products.push(mk('x','ナッツのクッキー',{stock:4,uses:[{pid:'w',qty:2}],stockMark:{k:'num',d:ago(1)}}));
   v.lockedDays={[ago(3)]:[{pid:'x',multi:1,made:6,seq:[k]},{pid:'p1',multi:1,made:6,seq:[k]}],[ago(20)]:[{pid:'x',multi:1}]}; v.madeLog={};
   v.staff.forEach(sf=>{ for(let i=0;i<7;i++) sf.shifts[i]={start:'09:00',end:'20:00'}; });
   v.range=7; v.startMode='today';
   st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2500);
 fr = p.frames().find(f=>f!==p.mainFrame());
 const info=await fr.evaluate(()=>({
   txt:document.body.innerText.includes('在庫を数えた日'), lv:document.body.innerText.includes('ならさない'), fin:document.body.innerText.includes('までに終わらせたい'),
   week:(document.querySelector('.weekhead')||{}).innerText, cols:[...document.querySelectorAll('.wcol')].map(c=>c.innerText.replace(/\n/g,' ')).join(' | '),
   head:[...document.querySelectorAll('.day .dayhead')].slice(0,3).map(h=>h.innerText.replace(/\n/g,' ')),
   lab:getComputedStyle(document.querySelector('.daylabel')).fontSize,
   sidebox:[...document.querySelectorAll('details.sidebox>summary')].map(x=>x.innerText)}));
 console.log(JSON.stringify(info,null,1));
 // 決まりのタブ
 await fr.evaluate(()=>{ document.querySelector('.rulebox>summary').click(); }); await p.waitForTimeout(200);
 await fr.evaluate(()=>[...document.querySelectorAll('.ruletab')][1].click()); await p.waitForTimeout(200);
 console.log('タブ2:', await fr.evaluate(()=>!!document.querySelector('.rulebox .capbody .dowgrid')), ' タブ1に戻す:', await fr.evaluate(()=>{[...document.querySelectorAll('.ruletab')][0].click(); return 1}));
 await p.waitForTimeout(200); console.log(' 決まりの中身', await fr.evaluate(()=>!!document.querySelector('.rulebox .addrow')));
 if(vp.width===820) await fr.locator('.rulebox').screenshot({path:SP+'v122_rule.png'});
 await fr.evaluate(()=>{ document.querySelector('.rulebox>summary').click(); });
 if(vp.width===820){ await fr.evaluate(()=>document.querySelector('.weekhead').scrollIntoView()); await p.screenshot({path:SP+'v122_plan.png'}); }
 // 作業できる時間を変える
 await fr.evaluate(()=>document.querySelectorAll('.day')[0].querySelector('.dayopen').click()); await p.waitForTimeout(400);
 const t0=await fr.evaluate(()=>document.querySelectorAll('.day')[0].querySelector('.dayhead').innerText.replace(/\n/g,' '));
 await fr.evaluate(()=>document.querySelectorAll('.day')[0].querySelector('.worktime').click()); await p.waitForTimeout(400);
 const ins=fr.locator('.finbybox input[type=time]');
 await ins.nth(1).fill('15:00'); await p.waitForTimeout(600);
 const t1=await fr.evaluate(()=>({h:document.querySelectorAll('.day')[0].querySelector('.dayhead').innerText.replace(/\n/g,' '),box:document.querySelector('.finbybox').innerText.replace(/\n/g,' '),adv:(document.querySelector('.finadvice')||{}).innerText}));
 console.log('前:',t0,'\n後:',JSON.stringify(t1));
 if(vp.width===820) await fr.locator('.day').first().screenshot({path:SP+'v122_day.png'});
 await check(fr,'計画（日を開く）');
 await fr.evaluate(()=>[...document.querySelectorAll('.finbybox button')].find(x=>/自動に戻す/.test(x.textContent)).click()); await p.waitForTimeout(500);
 console.log('自動に戻す:',await fr.evaluate(()=>document.querySelectorAll('.day')[0].querySelector('.dayhead').innerText.replace(/\n/g,' ')));
 await fr.evaluate(()=>document.querySelectorAll('.day')[0].querySelector('.dayopen').click()); await p.waitForTimeout(300);
 // （ここから下の「過去の日のできた数」は ver.125 でやめた機能なので、ここで終わる）
 console.log('errors', errs); await b.close(); continue;
 // 過去の日のできた数
 await fr.evaluate(()=>document.querySelector('.pastbox>summary').click()); await p.waitForTimeout(200);
 console.log('過去の日:',await fr.evaluate(()=>document.querySelector('.pastbox').innerText.replace(/\n/g,' ')));
 await fr.evaluate(()=>document.querySelector('.pastbox .chipbtn').click()); await p.waitForTimeout(300);
 let dlg=[]; p.on('dialog',async d=>{dlg.push(d.message().slice(0,40)); await d.accept();}); fr.page && 0;
 const row=n=>fr.locator('.pastbox .maderow').filter({hasText:n}).locator('input');
 await row('ナッツのクッキー').click(); await row('ナッツのクッキー').fill('6'); await row('ナッツのクッキー').press('Enter'); await p.waitForTimeout(600);
 await row('クッキー2').click(); await row('クッキー2').fill('6'); await row('クッキー2').press('Enter'); await p.waitForTimeout(600);
 const sv=JSON.parse(await p.evaluate(()=>__debug.state.blockworkValue)); const S=id=>sv.products.find(x=>x.id===id).stock;
 console.log('確認:',dlg,' ナッツのクッキー',S('x'),'(4+6=10) 生地',S('w'),'(28) クッキー2',S('p1'),'(1+6=7のはず・見込みから) madeLog',JSON.stringify(sv.madeLog));
 if(vp.width===820) await fr.locator('.pastbox').screenshot({path:SP+'v122_past.png'});
 await check(fr,'計画');
 console.log('errors', errs); await b.close(); }
})();
