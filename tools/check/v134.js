// ver.134：タブを「計画・在庫・注文・商品・設定」にまとめた・自動／手動の切りかえをなくした・CSVから取り込みをなくした・在庫のカテゴリ見出しを上に止める
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP=process.env.SP||'/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
const click=(fr,t)=>fr.evaluate(t=>{ const b=[...document.querySelectorAll('nav.tabs button')].find(b=>b.textContent.trim()===t); b&&b.click(); return !!b; },t);
(async()=>{
 for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp});
 console.log('=== ',vp.width);
 console.log('CSVから取り込み ボタン:', await p.evaluate(()=>!!document.getElementById('btn-import-materials')), ' 小窓:', await p.evaluate(()=>!!document.getElementById('import-modal-backdrop')));
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 let fr = p.frames().find(f=>f!==p.mainFrame());
 await click(fr,'商品'); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ document.querySelector('.pcardhead').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ [...document.querySelectorAll('.pbody .chipbtn')][0].click(); }); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); const s1=v.staff[0].id; const k=v.procs[0].id;
   const cats=['焼き菓子','クッキー缶のなかみ','ケーキ・タルト','仕掛品','ギフト'];
   v.categories=cats; v.products=[];
   const mk=(id,name,cat)=>({id,name,code:id,category:cat,unit:'袋',yieldBase:6,multis:[1],maxMulti:1,stock:5,safety:6,active:true,status:'sale',procOrder:[k],procs:{[k]:{[s1]:{setup:5,per:10}}},season:{months:[]},uses:[],dow:{0:2,1:2,2:2,3:2,4:2,5:2,6:2}});
   cats.forEach((c,ci)=>{ for(let i=0;i<8;i++) v.products.push(mk('p'+ci+'_'+i,c+'の商品'+(i+1),c)); });
   st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2500);
 fr = p.frames().find(f=>f!==p.mainFrame());
 const tabs=()=>fr.evaluate(()=>({main:[...document.querySelectorAll('nav.tabs .tabrow .tab')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join(' '), sub:[...document.querySelectorAll('nav.tabs .subtab')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join(' '), h:Math.round(document.querySelector('nav.tabs').getBoundingClientRect().height), v:getComputedStyle(document.documentElement).getPropertyValue('--tabsh')}));
 console.log('計画:', JSON.stringify(await tabs()));
 console.log('自動/手動の切りかえ:', await fr.evaluate(()=>[...document.querySelectorAll('.segbtn')].some(b=>/^(自動|手動)$/.test(b.textContent))));
 await click(fr,'設定'); await p.waitForTimeout(300);
 console.log('設定:', JSON.stringify(await tabs()));
 await click(fr,'休み'); await p.waitForTimeout(300);
 await click(fr,'在庫'); await p.waitForTimeout(300);
 await click(fr,'設定'); await p.waitForTimeout(300);
 console.log('在庫→設定（前の休みに戻る）:', JSON.stringify(await tabs()));
 await fr.locator('nav.tabs').screenshot({path:SP+'v134_nav_'+vp.width+'.png'});
 await check(fr,'設定・休み');
 await click(fr,'在庫'); await p.waitForTimeout(500);
 // 見出しの位置をスクロールしながら測る
 const res=await fr.evaluate(async()=>{
   const nav=document.querySelector('nav.tabs'), out=[];
   const H=document.documentElement.scrollHeight-innerHeight;
   for(let y=0;y<=H;y+=37){ scrollTo(0,y); await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
     const nb=nav.getBoundingClientRect().bottom;
     const stuck=[...document.querySelectorAll('.stockpage details.catgroup[open]')].map(d=>{const s=d.querySelector(':scope>summary').getBoundingClientRect(), r=d.getBoundingClientRect(); return {cat:d.dataset.cat,top:s.top,gtop:r.top,gbot:r.bottom,sh:s.height};})
       .filter(g=>g.gtop<nb && g.gbot>nb+g.sh);
     stuck.forEach(g=>out.push({y,cat:g.cat,off:Math.round((g.top-nb)*10)/10}));
   }
   return out;
 });
 const bad=res.filter(r=>Math.abs(r.off+1)>1.01);
 console.log('見出しが上で止まっている場面', res.length, ' ずれ', bad.length, bad.slice(0,3), ' カテゴリ', [...new Set(res.map(r=>r.cat))].join('・'));
 // 途中の見た目
 const mid=res[Math.floor(res.length/2)]; if(mid){ await fr.evaluate(y=>scrollTo(0,y),mid.y); await p.waitForTimeout(200); await p.screenshot({path:SP+'v134_stock_'+vp.width+'.png'}); }
 // 閉じた見出しは止めない（ふつうに流れる）・閉じても開いても位置がとぶ／ずれない
 await fr.evaluate(()=>scrollTo(0,0));
 await check(fr,'在庫');
 console.log('エラー:', errs.length?errs:'なし');
 await b.close();
 }
})();
