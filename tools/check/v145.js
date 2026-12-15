// ver.145：ブロックワークの「計画・在庫・注文・計画の設定」を左のメニューから開く（統合の3段目の1つ目）
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
(async()=>{ for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp, hasTouch:true}); p.on('console',m=>{ if(m.type()==='error') console.log('console:',m.text().slice(0,200)); }); console.log('=== ',vp.width);
 const fr=p.frames()[1];
 const st=async(w)=>{ const r=await p.evaluate(()=>({nav:[...document.querySelectorAll('.nav button.active')].map(b=>b.textContent.trim()).join(','), view:document.querySelector('.view.active').id}));
   const f=await fr.evaluate(()=>{ const n=document.querySelector('nav.tabs'); return {tab:window.__bwTab, h1:((document.querySelector('.head h1')||{}).firstChild||{}).textContent, sub:!!document.querySelector('.head .sub'), navH:Math.round(n.getBoundingClientRect().height), subtabs:[...document.querySelectorAll('.subtab')].map(x=>(x.classList.contains('on')?'*':'')+x.textContent).join(' ')}; });
   console.log(w.padEnd(14), 'メニュー['+r.nav+']', r.view, 'タブ='+f.tab, '見出し='+f.h1+(f.sub?'(説明あり)':''), '上の段の高さ='+f.navH, f.subtabs); };
 const nav=async t=>{ await p.locator('.nav button',{hasText:t}).first().click(); await p.waitForTimeout(900); };
 await p.waitForTimeout(1500);
 console.log('メニュー:', await p.evaluate(()=>[...document.querySelectorAll('.nav button')].map(b=>b.textContent.trim()).join(' / ')));
 await nav('計画'); await st('はじめ');
 await nav('在庫'); await st('在庫');
 console.log('  在庫のチップの段の上:', await fr.evaluate(()=>{ scrollTo(0,1500); return new Promise(r=>setTimeout(()=>{ const c=document.querySelector('.catjump'); r(c?Math.round(c.getBoundingClientRect().top):'なし'); },400)); }));
 await check(p,'在庫');
 await nav('注文'); await st('注文'); await check(p,'注文');
 await nav('計画の設定'); await st('計画の設定'); await check(p,'計画の設定');
 await fr.evaluate(()=>{ [...document.querySelectorAll('.subtab')].find(b=>b.textContent==='工程').click(); }); await p.waitForTimeout(500); await st('→ 工程');
 await nav('原材料マスタ'); await nav('在庫'); await st('原材料→在庫');
 await nav('計画の設定'); await st('→計画の設定');
 await nav('計画'); await st('計画'); await check(p,'計画');
 if(vp.width===1180) await p.screenshot({path:SP+'v145_plan_1180.png'});
 // 計画の中から別のタブへ（データタブを開く などのボタン）→ メニューもついてくる
 await fr.evaluate(()=>window.__bwGo('data')); await p.waitForTimeout(500); await st('中からデータへ');
 // 原価計算の「計画の設定で編集する」
 await p.evaluate(()=>__debug.state.editingProductId=null);
 errs.length&&console.log('errors',errs); await b.close(); } })();
