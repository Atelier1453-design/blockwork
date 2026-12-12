// ver.133：焼き菓子を作らない日（何の日かを書ける）・注文の並べ替え（近い順／遠い順・月ごと）・栄養成分のまとめて入れるで手入力
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP=process.env.SP||'/tmp/claude-0/s/821818573031/scratchpad/';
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
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue);
   v.closedDays=[]; v.closedDates=[]; v.openDates=[]; v.orderOnlyDates=['2026-12-23','2026-12-24']; v.noBakeWhy={'2026-12-24':'ケーキ'};
   v.startMode='date'; v.startDate='2026-12-20'; v.range=10;
   v.events=[['a','1月の注文','2027-01-10'],['b','12月の注文A','2026-12-24'],['c','12月の注文B','2026-12-15'],['d','2月の注文','2027-02-03']].map(([id,name,date])=>({id,name,date,kind:'gift',repeat:'once',items:[]}));
   st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2500); fr = p.frames().find(f=>f!==p.mainFrame());
 await fr.evaluate(()=>localStorage.removeItem('bwEvView'));
 await tab(fr,'計画'); await p.waitForTimeout(800);
 console.log('見出し:', await fr.evaluate(()=>[...document.querySelectorAll('.days>article.day')].filter(a=>/^2026-12-2[2-5]/.test(a.dataset.date)).map(a=>a.querySelector('.dh1').innerText.replace(/\s+/g,' ')).join(' / ')));
 // 休み
 await tab(fr,'休み'); await p.waitForTimeout(400);
 await fr.evaluate(()=>{ [...document.querySelectorAll('.prefbtn')].find(b=>b.textContent==='焼き菓子を作らない日').click(); }); await p.waitForTimeout(300);
 console.log('一覧:', await fr.evaluate(()=>[...document.querySelectorAll('.nbkrow')].map(r=>r.querySelector('.nbkdate').textContent+'['+([...r.querySelectorAll('.prefbtn.on')].map(x=>x.textContent).join()||'-')+']').join(' ')));
 await fr.evaluate(()=>{ const r=document.querySelectorAll('.nbkrow')[0]; [...r.querySelectorAll('.prefbtn')].find(x=>x.textContent==='掃除').click(); }); await p.waitForTimeout(300);
 const why=()=>p.evaluate(()=>JSON.stringify(JSON.parse(__debug.state.blockworkValue).noBakeWhy));
 console.log('掃除を押す:', await why());
 await fr.fill('.nbkrow:nth-of-type(3) .nbkwhy','お渡しだけ'); await fr.evaluate(()=>document.activeElement.blur()); await p.waitForTimeout(300);
 console.log('書く:', await why());
 console.log('カレンダー:', await fr.evaluate(()=>{ const box=[...document.querySelectorAll('.calbox')].find(x=>x.querySelector('h5').textContent.includes('12月')); return ['23','24'].map(n=>{const c=[...box.querySelectorAll('button.cal')].find(x=>x.querySelector('.caln').textContent===n), m=c.querySelector('.calmark'); return m.textContent+(m.scrollHeight>m.clientHeight+1||m.getBoundingClientRect().right>c.getBoundingClientRect().right+0.5?'(切れ)':'(収まる)');}).join(','); }));
 await fr.locator('.nbklist').screenshot({path:SP+'v133_nbk_'+vp.width+'.png'});
 await check(fr,'休み');
 await fr.evaluate(()=>{ [...document.querySelectorAll('.nbkrow')][1].querySelector('.nbkdel').click(); }); await p.waitForTimeout(300);
 console.log('外す:', await p.evaluate(()=>JSON.parse(__debug.state.blockworkValue).orderOnlyDates.join(',')), await why());
 // 注文
 await tab(fr,'注文'); await p.waitForTimeout(400);
 const names=()=>fr.evaluate(()=>[...document.querySelectorAll('.evtab .pcard, .evtab .evmonth')].map(x=>x.classList.contains('evmonth')?'【'+x.innerText.replace(/\s+/g,' ')+'】':(x.querySelector('.pcardname').innerText.match(/\d+月の注文\w?/)||['?'])[0]).join(' | '));
 console.log('はじめ:', await names());
 await fr.click('.evsortbtn >> nth=0'); await p.waitForTimeout(200); console.log('逆:', await names());
 await fr.click('.evsortbtn >> nth=0'); await fr.click('.evsortbtn >> nth=1'); await p.waitForTimeout(200); console.log('月ごと:', await names());
 await fr.click('.evmonth >> nth=0'); await p.waitForTimeout(200); console.log('12月を閉じる:', await names());
 await fr.locator('.evtab').screenshot({path:SP+'v133_ev_'+vp.width+'.png'});
 await check(fr,'注文');
 await fr.click('.evmonth >> nth=0'); await fr.click('.evsortbtn >> nth=1');
 // 栄養成分
 await p.evaluate(()=>{ const st=__debug.state; st.materials=[{id:'m1',name:'薄力粉',kind:'food',qty:1000,unit:'g',price:500,unitPrice:.5,category:'粉'},{id:'m2',name:'バニラビーンズ',kind:'food',qty:10,unit:'g',price:3000,unitPrice:300,category:'香料'}]; __debug.rebuildMaterialIndex(); __debug.rebuildMaterialCategories(); __debug.rebuildMaterialCategoryFilter(); });
 await p.click('.nav button[data-view="materials"]'); await p.waitForTimeout(400);
 await p.click('#btn-nutri-bulk'); await p.waitForTimeout(300);
 await p.click('.nb-row[data-i="1"] .nb-cur'); await p.waitForTimeout(200);
 for (const [k,v] of [['kcal','288'],['protein','4'],['fat','2.5'],['carb','60'],['salt','0']]) { await p.fill(`.nb-mi[data-k="${k}"]`,v); await p.dispatchEvent(`.nb-mi[data-k="${k}"]`,'change'); }
 console.log('手で入れた:', await p.textContent('.nb-row[data-i="1"] .nb-cur'), await p.isChecked('.nb-row[data-i="1"] .nb-on'), await p.textContent('#nb-ok'));
 await p.screenshot({path:SP+'v133_nb_'+vp.width+'.png'});
 await check(p,'まとめて入れる（手で）');
 await p.click('#nb-ok'); await p.waitForTimeout(300);
 console.log('保存:', await p.evaluate(()=>__debug.state.materials.map(m=>m.name+':'+JSON.stringify(m.nutrition)).join(' ')));
 console.log('errors', errs); await b.close(); }
})();
