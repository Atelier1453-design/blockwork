// ver.147：注文の画面を工房ノートの見た目にそろえる（見出しの i・追加の段・件数と並べ方・種類の色の線のカード・日付は 12/17（木））
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
(async()=>{ for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp, hasTouch:true}); console.log('=== ',vp.width); await p.waitForTimeout(1200);
 await p.evaluate(()=>{ const st=__debug.state; const v=JSON.parse(st.blockworkValue||'null'); const P=v.products;
   const mk=(id,name,date,kind,extra)=>Object.assign({id,name,date,repeat:'once',items:[{productId:P[0].id,qty:6}],auto:false,total:0,autoPids:[],person:'',tel:'',memo:'',kind,handover:'bara',mats:[],paid:false,time:'10:00'},extra||{});
   v.events=[mk('e1','山田さま','2026-12-20','gift',{paid:true}),mk('e3','佐藤さま（バースデー）','2026-12-18','deco'),mk('e4','カフェ△△ 定期','2026-12-10','other',{repeat:'weekly'}),mk('e5','鈴木さま','2027-01-09','custom')];
   st.blockworkValue=JSON.stringify(v); });
 await p.evaluate(()=>__debug.loadBlockworkFrame(true)); await p.waitForTimeout(1500);
 await p.locator('.nav button',{hasText:'注文'}).first().click(); await p.waitForTimeout(900);
 const fr=p.frames()[1];
 const L=()=>fr.evaluate(()=>[...document.querySelectorAll('.evtab .pcard')].map(c=>c.className.match(/evk-\w+/)[0].slice(4)+':'+c.querySelector('.pcardname').childNodes[1].textContent+' '+c.querySelector('.pcardmeta').innerText.replace(/\n/g,' / ')));
 console.log('見た目', JSON.stringify(await fr.evaluate(()=>({kn:!!document.querySelector('.wrap.kn'), 見出し:document.querySelector('.head h1').firstChild.textContent, i:!!document.querySelector('.head h1 .bwinfo'), 説明の文が上に残っている:!!document.querySelector('.evtab > .lead'), 件数:document.querySelector('.evcount').textContent, 追加の段の行:(()=>{ const ys=[...document.querySelectorAll('.evtab .addbox > *')].map(x=>Math.round(x.getBoundingClientRect().top)); return new Set(ys).size; })()}))));
 console.log('一覧', (await L()).join(' | '));
 await check(p,'注文');
 // 新しい注文を足す → 一番上に・開いた形
 await fr.evaluate(()=>{ const i=document.querySelector('.evtab .addbox .evname'); const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i,'テストの注文'); i.dispatchEvent(new Event('input',{bubbles:true})); });
 await p.waitForTimeout(200); await fr.evaluate(()=>document.querySelector('.evtab .addbox .primary').click()); await p.waitForTimeout(600);
 console.log('足したあと 一番上', (await L())[0], ' 件数', await fr.evaluate(()=>document.querySelector('.evcount').textContent), ' 開いた', await fr.evaluate(()=>!!document.querySelector('.evtab .pcard.justadded .evform')));
 await check(p,'注文 開いた');
 await fr.evaluate(()=>[...document.querySelectorAll('.evsortbtn')].find(x=>/月ごと/.test(x.textContent)).click()); await p.waitForTimeout(400);
 console.log('月ごと', await fr.evaluate(()=>[...document.querySelectorAll('.evmonth')].map(x=>x.innerText.replace(/\n/g,' ')).join(' | ')));
 await fr.evaluate(()=>[...document.querySelectorAll('.evsortbtn')].find(x=>/月ごと/.test(x.textContent)).click()); await p.waitForTimeout(300);
 errs.length&&console.log('errors',errs); await b.close(); } })();
