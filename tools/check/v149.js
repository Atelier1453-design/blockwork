// ver.149：計画の画面も工房ノートの見た目（kn）。説明は見出しの i、左はしは 40px にそろう、日はカード（角16px）
const {open}=require('./setup.js');const {check}=require('./ovf.js');
(async()=>{let bad=0;for(const vp of [{width:1180,height:820},{width:820,height:1180}]){
 const {b,p,errs}=await open({viewport:vp,hasTouch:true});await p.waitForTimeout(1500);
 await p.locator('.nav button',{hasText:'計画'}).first().click();await p.waitForTimeout(900);
 const fr=p.frames()[1];
 const r=await fr.evaluate(()=>{const q=s=>document.querySelector(s);const wr=q('.wrap');
  const d=q('.days>article.day');const ws=q('.weekstrip');const ctl=q('.planpage .controls');
  const wl=wr.getBoundingClientRect().left;const L=e=>e?Math.round(e.getBoundingClientRect().left-wl):null;
  return {kn:wr.classList.contains('kn'),sub:!!q('.head .sub'),info:!!q('.head h1 .bwinfo'),pp:!!q('.planpage'),
   見出し:L(q('.head h1')),日:L(d),週:ws&&L(ws.firstElementChild),操作:ctl&&L(ctl.firstElementChild),角:d&&getComputedStyle(d).borderTopLeftRadius};});
 console.log(vp.width,JSON.stringify(r));
 const ok=r.kn&&!r.sub&&r.info&&r.pp&&r.日===r.見出し&&r.週===r.見出し&&r.操作===r.見出し&&r.角==='16px';
 if(!ok){bad++;console.log('NG',vp.width)}
 await check(p,'計画 '+vp.width);
 if(errs.length){bad++;console.log('errors',errs)}await b.close();}
 console.log(bad?'★ NG':'★ v149 OK');process.exit(bad?1:0)})();
