// ver.135：在庫タブのカテゴリのチップの段を上に止める（見出しは止めない）・一覧モード
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP=process.env.SP||'/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
const click=(fr,t,sel)=>fr.evaluate(([t,sel])=>{ const b=[...document.querySelectorAll(sel||'nav.tabs button')].find(b=>b.textContent.trim()===t); b&&b.click(); return !!b; },[t,sel]);
(async()=>{
 for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp});
 console.log('=== ',vp.width);
 await p.evaluate(()=>{ __debug.state.blockworkValue=null; });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.click('.nav button[data-view="blockwork"]'); await p.waitForTimeout(2500);
 let fr = p.frames().find(f=>f!==p.mainFrame());
 await click(fr,'商品'); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ document.querySelector('.pcardhead').click(); }); await p.waitForTimeout(300);
 await fr.evaluate(()=>{ [...document.querySelectorAll('.pbody .chipbtn')][0].click(); }); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue); const s1=v.staff[0].id; const k=v.procs[0].id;
   const cats=['焼き菓子','クッキー','半生菓子','クッキー缶のなかみ','仕掛品','ギフト'];
   const names=['フロランタン','アーモンドとキャラメルのフロランタン','ガレットブルトンヌ','スノーボール（いちご）','マカデミアナッツのサブレ','ショコラノア','レモンケーキ','フィナンシェ'];
   v.categories=cats; v.products=[];
   const mk=(id,name,cat,i)=>({id,name,code:id,category:cat,unit:'袋',yieldBase:6,multis:[1],maxMulti:1,stock:[0,3,8,20,40,5,12,2][i],safety:6,active:true,status:i===7&&cat==='ギフト'?'order':'sale',procOrder:[k],procs:{[k]:{[s1]:{setup:5,per:10}}},season:{months:[]},uses:[],dow:{0:2,1:2,2:2,3:2,4:2,5:2,6:2}});
   cats.forEach((c,ci)=>{ for(let i=0;i<8;i++) v.products.push(mk('p'+ci+'_'+i,names[i],c,i)); });
   st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(2500);
 fr = p.frames().find(f=>f!==p.mainFrame());
 await fr.evaluate(()=>{ try{localStorage.setItem('bwStockList','0')}catch(e){} });
 await click(fr,'在庫'); await p.waitForTimeout(600);
 // スクロールしてもチップの段がタブのすぐ下にあるか
 const res=await fr.evaluate(async()=>{
   const nav=document.querySelector('nav.tabs'), cj=document.querySelector('.stockpage .catjump'), out=[];
   const H=document.documentElement.scrollHeight-innerHeight; const y0=cj.getBoundingClientRect().top+scrollY;
   for(let y=0;y<=H;y+=53){ scrollTo(0,y); await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
     const nb=nav.getBoundingClientRect().bottom, t=cj.getBoundingClientRect().top;
     if(y>y0) out.push(Math.round(t-nb)); }
   const head=[...document.querySelectorAll('.stockpage summary.cathead')].map(x=>getComputedStyle(x).position);
   return {n:out.length, offs:[...new Set(out)], head:[...new Set(head)], btns:[...cj.querySelectorAll('button')].map(b=>b.textContent).join('｜')};
 });
 console.log('チップの段:', JSON.stringify(res));
 // ずっと下からギフトへ飛ぶ
 await fr.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight)); await p.waitForTimeout(200);
 await click(fr,'焼き菓子','.catjump button'); await p.waitForTimeout(2500);
 console.log('いちばん下から「焼き菓子」:', await fr.evaluate(()=>{ const d=document.querySelector('details.catgroup[data-cat="焼き菓子"]'), cj=document.querySelector('.stockpage .catjump'); return {gtop:Math.round(d.getBoundingClientRect().top), cjBottom:Math.round(cj.getBoundingClientRect().bottom)}; }));
 await p.screenshot({path:SP+'v135_jump_'+vp.width+'.png'});
 await check(fr,'在庫');
 // 一覧モード
 await fr.evaluate(()=>scrollTo(0,0));
 await fr.evaluate(()=>[...document.querySelectorAll('.knseg button')].find(b=>b.textContent==='一覧').click()); await p.waitForTimeout(500);
 const lm=await fr.evaluate(()=>{ const c=[...document.querySelectorAll('.skcell')]; const last=c[c.length-1].getBoundingClientRect();
   const cut=c.filter(x=>{const n=x.querySelector('.skcn'); return n.scrollHeight>n.clientHeight+1 || x.scrollWidth>x.clientWidth+1 || n.getClientRects().length===0;}).map(x=>x.innerText.replace(/\n/g,' '));
   const cols=[...new Set([...document.querySelectorAll('.lmcols details.catgroup')].map(d=>Math.round(d.getBoundingClientRect().left)))].length;
   const catLines=[...document.querySelectorAll('.lmcols .lmcn')].map(x=>{const lh=parseFloat(getComputedStyle(x).lineHeight)||parseFloat(getComputedStyle(x).fontSize)*1.5; return x.textContent+':'+(Math.round(x.getBoundingClientRect().height/lh))+'行 '+getComputedStyle(x).fontSize;}).join(' / ');
   const lines=n=>{const t=n.firstChild; if(!t) return ''; const r=document.createRange(); let out=[],cur='',top=null; for(let i=0;i<t.length;i++){ r.setStart(t,i); r.setEnd(t,i+1); const rc=r.getClientRects()[0]; const ch=t.data[i]; if(ch==='\u200b') continue; if(!rc){cur+=ch;continue;} if(top!==null&&rc.top>top+3){out.push(cur);cur='';} top=rc.top; cur+=ch; } out.push(cur); return out.join('｜'); };
   const wrapped=[...new Set(c.map(x=>x.querySelector('.skcn')).filter(n=>n.style.whiteSpace==='normal').map(n=>lines(n)+' '+(n.style.fontSize||'12.5px')))];
   const small=[...new Set(c.map(x=>x.querySelector('.skcn')).filter(n=>n.style.fontSize).map(n=>n.textContent+' '+n.style.fontSize))];
   return {cols, catLines, wrapped, small, cells:c.length, rows:document.querySelectorAll('.skrow').length, lastBottom:Math.round(last.bottom), vh:innerHeight, cut, sample:c.slice(0,8).map(x=>x.className.replace('skcell ','')+':'+x.innerText.replace(/\n/g,' ')).join(' / '), legend:document.querySelector('.sklegend').innerText.replace(/\n/g,' ')}; });
 console.log('一覧モード:', JSON.stringify(lm));
 await p.screenshot({path:SP+'v135_list_'+vp.width+'.png'});
 await check(fr,'在庫・一覧モード');
 // 商品をタップ→その行へ
 await fr.evaluate(()=>[...document.querySelectorAll('.skcell')].filter(x=>x.innerText.indexOf('レモンケーキ')>=0)[3].click()); await p.waitForTimeout(500);
 console.log('タップ後:', await fr.evaluate(()=>{ const r=document.querySelector('.skrow.flash'); const cj=document.querySelector('.stockpage .catjump'); return r?{row:r.querySelector('.sname').innerText, cat:r.closest('details').dataset.cat, top:Math.round(r.getBoundingClientRect().top), cjBottom:Math.round(cj.getBoundingClientRect().bottom), list:document.querySelectorAll('.skcell').length}:'行なし'; }));
 console.log('エラー:', errs.length?errs:'なし');
 await b.close();
 }
})();
