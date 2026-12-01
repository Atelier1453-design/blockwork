// ver.124：手で入れた作業時間の始まりから組む／週の帯の日を押すとその日へ
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
(async()=>{ for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp}); console.log('=== ',vp.width);
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 let fr = p.frames().find(f=>f!==p.mainFrame());
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue||'null'); if(!v) return; v.staff.forEach(sf=>{for(let i=0;i<7;i++) sf.shifts[i]={start:'09:00',end:'20:00'}}); st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2500);
 fr = p.frames().find(f=>f!==p.mainFrame());
 const H=()=>fr.evaluate(()=>[...document.querySelectorAll('.day')].find(d=>!d.classList.contains('closed')).querySelector('.dayhead').innerText.replace(/\n/g,' ').slice(0,60));
 console.log('前:',await H());
 await fr.evaluate(()=>[...document.querySelectorAll('.day')].find(d=>!d.classList.contains('closed')).querySelector('.dayopen').click()); await p.waitForTimeout(400);
 const ins=fr.locator('.finbybox input[type=time]');
 await ins.nth(0).fill('13:30'); await p.waitForTimeout(500); await ins.nth(1).fill('20:00'); await p.waitForTimeout(600);
 console.log('13:30〜20:00 にしたあと:',await H());
 console.log('バーの終わり:',await fr.evaluate(()=>[...document.querySelectorAll('.day')].find(d=>!d.classList.contains('closed')).querySelector('.bars').innerText.replace(/\n/g,' ')));
 const ag=await fr.evaluate(()=>{const t=[...document.querySelectorAll('.day')].find(d=>!d.classList.contains('closed')).innerText.match(/\d\d:\d\d/g)||[];return t.filter(x=>x<'13:30').slice(0,5)});
 console.log('13:30より前の時刻:',ag);
 await check(fr,'計画');
 // 週の帯
 await fr.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(200);
 const cols=await fr.evaluate(()=>[...document.querySelectorAll('.wcol')].map((c,i)=>[i,c.classList.contains('closed'),c.querySelector('.wdate').textContent]));
 for (const tgt of cols.filter(x=>!x[1]).slice(1,4)) {
 await fr.evaluate(()=>window.scrollTo(0,0)); await fr.evaluate(i=>document.querySelectorAll('.wcol')[i].click(),tgt[0]); await p.waitForTimeout(1200);
 console.log('帯で',tgt[2],'を押す →',JSON.stringify(await fr.evaluate(()=>{const d=[...document.querySelectorAll('article.day')].find(x=>x.querySelector('.detail'));return d?{open:d.querySelector('.daylabel').textContent,top:Math.round(d.getBoundingClientRect().top)}:null})));
 }
 console.log('errors',errs); await b.close(); } })();
