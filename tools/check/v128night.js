// ver.128：夜中（5時まで）は、まだ前の日を「今日」として計画を出す
const {open}=require('./setup.js');
(async()=>{
 const {b,p,errs}=await open({});
 for (const [t,label] of [['2026-12-09T01:30:00','12/9 1:30'],['2026-12-09T05:10:00','12/9 5:10'],['2026-12-08T23:50:00','12/8 23:50']]) {
   await p.clock.setFixedTime(new Date(t));
   await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
   await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
   const fr = p.frames().find(f=>f!==p.mainFrame());
   const first=await fr.evaluate(()=>{ const a=document.querySelector('article.day'); return a&&a.dataset.date; });
   console.log(label,'→ 計画の最初の日',first);
 }
 console.log('errors',errs); await b.close();
})();
