// ver.155：仕掛品の「注文時だけ」・作った数を足しても仕掛品は「今日数えた」にしない・在庫と棚卸しで改行→下の品目・在庫0も取り込む・単位の幅
const {open}=require('./setup.js');const {check}=require('./ovf.js');
const SP='/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
(async()=>{let bad=0;const ng=(c,m)=>{if(!c){bad++;console.log('NG',m);}else console.log('ok',m);};
for(const vp of [{width:1180,height:820},{width:820,height:1180}]){
 const w=vp.width;const {b,p,errs}=await open({viewport:vp});console.log('=== ',w);
 await p.evaluate(()=>{const st=__debug.state;const v=JSON.parse(st.blockworkValue);
  const F=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
  const mk=(id,name,o)=>Object.assign({id,name,code:id,category:'焼き菓子',unit:'袋',yieldBase:6,multis:[1],stock:10,stockMark:{k:'num',d:'2026-12-20'},safety:0,active:true,status:'sale',procOrder:[],procs:{},season:{months:[]},uses:[],dow:{}},o||{});
  v.products=[mk('w','ナッツの生地',{category:'仕掛品',stock:50,unit:'g'}),mk('x','ナッツのクッキー',{stock:4,uses:[{pid:'w',qty:2}]}),mk('y','クッキー0',{code:'',stock:0,unit:'カット'}),mk('z','クッキー1',{code:'',stock:3,unit:'個'})];
  st.products[0].planning={countUnit:'カット'};st.products[1].planning={countUnit:'個'};st.stocktakes={};
  st.blockworkValue=JSON.stringify(v);});
 await p.evaluate(()=>__debug.loadBlockworkFrame(true));await p.click('.nav button[data-view="blockwork"][data-bwtab="stock"]');await p.waitForTimeout(2500);
 const fr=p.frames()[1];
 // 1) 仕掛品の状態の選び方
 const opts=await fr.evaluate(()=>{const r=[...document.querySelectorAll('.stockrow')].find(r=>/ナッツの生地/.test(r.textContent));const s=r&&r.querySelector('select.stsel');return s?[...s.options].map(o=>o.textContent):null;});
 console.log('仕掛品の状態',opts);ng(opts&&opts.join()==='使用中,注文時だけ,未使用','仕掛品に注文時だけ');
 // 2) 作った数を足す → 仕掛品は「今日数えた」にならない
 const inp=fr.locator('.stockrow').filter({hasText:'ナッツのクッキー'}).locator('.addin input');
 await inp.click();await inp.fill('6');await inp.press('Enter');await p.waitForTimeout(700);
 const wt=await fr.evaluate(()=>[...document.querySelectorAll('.stockrow')].find(r=>/ナッツの生地/.test(r.textContent)).querySelector('.cntinfo').textContent);
 const wcls=await fr.evaluate(()=>[...document.querySelectorAll('.stockrow')].find(r=>/ナッツの生地/.test(r.textContent)).className);
 console.log('生地の表示',wt,wcls);ng(/12\/20に数えた/.test(wt)&&!/今日/.test(wt)&&!/checked/.test(wcls),'仕掛品は今日数えたにしない');
 // 3) 在庫の数の欄で改行 → すぐ下の品目の数の欄
 const nameOf=()=>fr.evaluate(()=>{const a=document.activeElement;const r=a&&a.closest('.skrow');return r?(r.querySelector('.sname')||{}).textContent+'|'+(a.closest('.sk-stock')?'stock':'other'):'none';});
 const si=fr.locator('.stockrow').filter({hasText:'ナッツのクッキー'}).locator('.sk-stock input');
 await si.click();await si.press('Enter');await p.waitForTimeout(300);const n1=await nameOf();console.log('改行のあと',n1);
 ng(/stock$/.test(n1)&&!/ナッツのクッキー/.test(n1),'在庫：下の品目の数の欄へ');
 // 4) 棚卸し：取り込み（0 も入る）・改行・単位の幅
 await p.click('.nav button[data-view="materials"]');await p.waitForTimeout(300);
 await p.evaluate(()=>document.getElementById('btn-open-stocktake').click());await p.waitForTimeout(600);
 await p.evaluate(()=>document.getElementById('st-import-bw').click());await p.waitForTimeout(500);
 if(await p.locator('#ask-modal-yes, #confirm-modal-ok').first().isVisible().catch(()=>false)) await p.locator('#ask-modal-yes, #confirm-modal-ok').first().click();
 await p.waitForTimeout(400);
 const cnt=await p.evaluate(()=>{const s=__debug.state.stocktakes;const y=Object.keys(s).sort().pop();return s[y].counts;});
 console.log('取り込み',JSON.stringify(cnt['p:p0']),JSON.stringify(cnt['p:p1']));ng(cnt['p:p0']&&cnt['p:p0'].n===0,'在庫0も0で入る');
 const rows=p.locator('.st-row[data-key^="p:"] input[data-f="n"]');
 await rows.nth(0).click();await rows.nth(0).press('Enter');await p.waitForTimeout(200);
 const k2=await p.evaluate(()=>document.activeElement.closest('.st-row').dataset.key);console.log('棚卸しの改行',k2);ng(k2==='p:p1','棚卸し：下の品目へ');
 const xs=await p.evaluate(()=>[...document.querySelectorAll('.st-row[data-key^="p:"] input[data-f="n"]')].slice(0,6).map(i=>Math.round(i.getBoundingClientRect().left)+':'+i.closest('.st-row').querySelector('.st-u').textContent));
 console.log('欄の左',xs.join(' '));ng(new Set(xs.map(x=>x.split(':')[0])).size===1,'個とカットで欄がそろう');
 await p.locator('.st-row[data-key="p:p0"]').scrollIntoViewIfNeeded();await p.screenshot({path:SP+'v155_st_'+w+'.png'});
 if(!(await check(p,'棚卸し '+w)))bad++;
 if(errs.length){bad++;console.log('errors',errs);}await b.close();}
 console.log(bad?'★ NG':'★ v155 OK');process.exit(bad?1:0)})();
