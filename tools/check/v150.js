// ver.150：棚卸し。袋・箱の欄は原材料マスタの容量・単位で（× 450g）、1つ分が1単位なら欄は1つ。
// 「棚卸ししない」（数と％から外す・次の年に引きつぐ）、カテゴリを数え終えたら ✓、全体の％、上に止まるカテゴリのチップ、名前で詳細へ
const {open}=require('./setup.js');const {check}=require('./ovf.js');
(async()=>{let bad=0;const ng=(c,m)=>{if(!c){bad++;console.log('NG',m);}};
for(const vp of [{width:1180,height:820},{width:820,height:1180}]){
 const w=vp.width;const {b,p,errs}=await open({viewport:vp,hasTouch:true});console.log('=== ',w);
 await p.evaluate(()=>{const st=window.__debug.state;
  const cats=[['粉類','food','g',1000,400],['乳製品','food','g',450,900],['チョコレート','food','g',1000,1800],['袋','supply','枚',100,800],['箱','supply','個',1,40],['リボン','supply','m',30,600]];
  const ms=[];let n=0;
  cats.forEach(([c,k,u,q,pr])=>{for(let i=0;i<5;i++){n++;ms.push({id:'mx'+n,name:c+'の材料'+(i+1)+(i==2?'（とても長い名前のもの・業務用サイズ）':''),unit:u,qty:q,price:pr+i*10,unitPrice:(pr+i*10)/q,category:c,kind:k,priceUpdatedAt:(i%3==0?'2025-03':'2026-06')});}});
  st.materials=st.materials.concat(ms);st.stocktakes={};});
 await p.evaluate(()=>document.getElementById('btn-open-stocktake').click());await p.waitForTimeout(600);
 const TAB=async t=>{await p.evaluate(t=>[...document.querySelectorAll('#st-tabs .st-tab')].find(x=>x.dataset.tab===t).click(),t);await p.waitForTimeout(300);await p.click('#st-open-all');await p.waitForTimeout(200);};
 await TAB('food');
 const tb=await p.evaluate(()=>({tabs:[...document.querySelectorAll('#st-tabs .st-tab b')].map(x=>x.textContent),chips:[...document.querySelectorAll('#st-chips .cat-chip')].map(x=>x.textContent)}));
 console.log(JSON.stringify(tb));ng(tb.tabs.join()==='製品,仕掛品,原材料,資材','4つのタブ');ng(!tb.chips.some(c=>/袋|箱|リボン/.test(c))&&tb.chips.length===3,'原材料のチップだけ');
 const 乳=await p.evaluate(()=>[...document.querySelectorAll('details.st-group')].find(d=>d.dataset.g.endsWith('/乳製品')).querySelector('.st-in').textContent);
 await TAB('sup');
 const G=k=>`details.st-group[data-g$="/${k}"]`;
 // 袋・箱の欄
 const t=await p.evaluate(()=>{const g=k=>[...document.querySelectorAll('details.st-group')].find(d=>d.dataset.g.endsWith('/'+k));
  return {箱:g('箱').querySelector('.st-in').textContent, 箱の値段:g('箱').querySelector('.st-cost').textContent, 袋の字:document.getElementById('st-list').textContent.includes('袋・箱')};});
 t.乳=乳;console.log(JSON.stringify(t));
 await TAB('food');
 ng(t.乳.includes('× 450g')&&t.乳.includes('（ばら）'),'容量で出す');ng(t.箱==='個','1つ分が1単位なら欄は1つ');ng(!/1個 ￥/.test(t.箱の値段),'同じ値段を2回出さない');ng(!t.袋の字,'袋・箱の字');
 // チョコレートを全部数える（0 も数えた）・1つは棚卸ししない
 const nrow=await p.locator(G('チョコレート')+' .st-row').count();
 for(let i=0;i<nrow;i++){const r=p.locator(G('チョコレート')+' .st-row').nth(i);
  if(i===3){await r.locator('button.st-sk').click();await p.waitForTimeout(200);await p.click('#confirm-modal-ok');await p.waitForTimeout(200);continue;}
  const inp=r.locator('input').last();await inp.click();await inp.fill(String(i));await inp.press('Tab');}
 await p.waitForTimeout(300);
 const r=await p.evaluate(()=>{const d=[...document.querySelectorAll('details.st-group')].find(d=>d.dataset.g.endsWith('/チョコレート'));
  return {done:d.classList.contains('done'),cnt:d.querySelector('.st-gcnt').textContent,chips:[...document.querySelectorAll('#st-chips .cat-chip.done')].map(c=>c.textContent),prog:document.getElementById('st-prog').textContent,
   skip:d.querySelectorAll('.st-row.skipped').length, zero:d.querySelector('.st-row').classList.contains('counted'), skipSaved:Object.keys(window.__debug.state.stocktakes['2026'].skip).length};});
 console.log(JSON.stringify(r));
 ng(r.done&&r.cnt.includes('✓')&&r.cnt.includes('4 / 4品'),'カテゴリの✓');ng(r.chips.length===1&&r.chips[0].startsWith('チョコレート'),'チップの✓');
 ng(/全体 \d+%/.test(r.prog)&&r.prog.includes('4 / '),'全体の％');ng(r.skip===1&&r.skipSaved===1,'棚卸ししない');ng(r.zero,'0 も数えた');
 // 次の年に引きつぐ
 const nx=await p.evaluate(()=>{const s=document.getElementById('st-year');const o=document.createElement('option');o.value='2027';s.appendChild(o);s.value='2027';s.dispatchEvent(new Event('change'));
  const k=Object.keys(window.__debug.state.stocktakes['2027'].skip).length;s.value='2026';s.dispatchEvent(new Event('change'));return k;});
 ng(nx===1,'次の年に引きつぐ');
 await TAB('food');
 // 名前の折れ方：長い名前は2行までで、切れ目のよい所だけ
 const wr=await p.evaluate(()=>[...document.querySelectorAll('#st-list .st-nm')].filter(x=>x.textContent.includes('とても')).map(x=>{const rg=document.createRange();const lines=[];
   const tn=[];const tw=document.createTreeWalker(x,NodeFilter.SHOW_TEXT);let n;while(n=tw.nextNode())tn.push(n);
   let top=null,cur='';tn.forEach(t=>{for(let i=0;i<t.length;i++){rg.setStart(t,i);rg.setEnd(t,i+1);const r=rg.getClientRects()[0];if(!r)continue;const y=Math.round(r.top);if(top!==null&&Math.abs(y-top)>4){lines.push(cur);cur='';}top=y;cur+=t.data[i];}});lines.push(cur);return lines;}));
 const okBreak=wr.every(ls=>ls.slice(0,-1).every(l=>/[のと・）)]$/.test(l)||ls[ls.indexOf(l)+1].startsWith('（')));
 console.log('名前の行', JSON.stringify(wr.slice(0,2)));ng(okBreak,'名前の折れ目');
 // チップで飛ぶ・止まる
 await TAB('sup');
 await p.evaluate(()=>[...document.querySelectorAll('#st-chips .cat-chip')].find(c=>c.textContent.startsWith('リボン')).click());await p.waitForTimeout(400);
 const j=await p.evaluate(()=>{const bar=document.getElementById('st-sticky');const B=bar.getBoundingClientRect();const d=[...document.querySelectorAll('details.st-group')].find(d=>d.dataset.g.endsWith('/リボン'));const tg=(d.previousElementSibling&&d.previousElementSibling.classList.contains('st-label'))?d.previousElementSibling:d;
  return {top:Math.round(B.top),bot:Math.round(B.bottom),t:Math.round(tg.getBoundingClientRect().top),stuck:bar.classList.contains('is-stuck')};});
 console.log('飛ぶ',JSON.stringify(j));ng(j.top===0&&j.stuck&&j.t>=j.bot&&j.t<j.bot+20,'チップで飛ぶ・止まる');
 if(!(await check(p,'棚卸し '+w)))bad++;
 // 名前で詳細：材料は編集の小窓、商品は詳細と「棚卸しに戻る」
 await p.locator(G('リボン')+' .st-nm').first().click();await p.waitForTimeout(400);
 ng(await p.evaluate(()=>document.getElementById('mm-name').value==='リボンの材料1'&&!!document.querySelector('.modal-backdrop:not([hidden])')),'材料の編集を開く');
 await p.evaluate(()=>{document.querySelectorAll('.modal-backdrop').forEach(m=>m.hidden=true);document.documentElement.classList.remove('modal-lock');});
 await p.evaluate(()=>[...document.querySelectorAll('#st-tabs .st-tab')].find(x=>x.dataset.tab==='prod').click());await p.waitForTimeout(300);
 await p.evaluate(()=>scrollTo(0,700));await p.waitForTimeout(200);
 await p.locator('#st-list .st-nm').nth(5).click();await p.waitForTimeout(600);
 const d=await p.evaluate(()=>({v:document.querySelector('.view.active').id,back:document.querySelector('#view-product-detail .detail-back').textContent}));
 ng(d.v==='view-product-detail'&&d.back==='← 棚卸しに戻る','商品の詳細');
 await p.locator('#view-product-detail .detail-back').click();await p.waitForTimeout(500);
 const bk=await p.evaluate(()=>({v:document.querySelector('.view.active').id,y:Math.round(scrollY)}));console.log('戻る',JSON.stringify(bk));ng(bk.v==='view-stocktake'&&Math.abs(bk.y-700)<5,'棚卸しに戻る');
 if(errs.length){bad++;console.log('errors',errs);}await b.close();}
 console.log(bad?'★ NG':'★ v150 OK');process.exit(bad?1:0)})();
