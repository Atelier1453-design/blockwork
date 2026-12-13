// ver.137：原材料の「買うページ」と、ショートカットから届いた値段を受け取る
const {open}=require('./setup.js'); const {check}=require('./ovf.js');
const SP=process.env.SP||'/tmp/claude-0/-home-user-blockwork/f14847d1-c082-552f-8482-b9f02e70ddda/scratchpad/';
(async()=>{
 for (const vp of [{width:1180,height:820},{width:820,height:1180}]) {
 const {b,p,errs}=await open({viewport:vp});
 console.log('=== ',vp.width);
 // 1) ショートカットのスクリプトを、いろいろな形のお店のページで動かす
 if(vp.width===1180){
  const script=await p.evaluate(()=>__debug.kpScript());
  const shop=await b.newPage();
  const run=async(html,sel)=>{ await shop.setContent('<html><head><title>テスト商品</title>'+html+'</head><body><p id="t">'+(sel||'')+'</p></body></html>');
    if(sel) await shop.evaluate(()=>{ const r=document.createRange(); r.selectNodeContents(document.getElementById('t')); getSelection().removeAllRanges(); getSelection().addRange(r); });
    const u=await shop.evaluate(s=>{ let out=null; const completion=x=>{out=x}; eval(s); return out; }, script);
    return decodeURIComponent((u.match(/#kp=([^&]*)/)||[])[1]||'?'); };
  console.log('JSON-LD（Product の offers）:', await run('<script type="application/ld+json">{"@context":"https://schema.org","@type":"Product","name":"x","offers":{"@type":"Offer","price":"1280","priceCurrency":"JPY"}}</script>'));
  console.log('JSON-LD（@graph・lowPrice）:', await run('<script type="application/ld+json">{"@graph":[{"@type":"WebSite"},{"@type":"Product","offers":{"@type":"AggregateOffer","lowPrice":980}}]}</script>'));
  console.log('meta itemprop:', await run('<meta itemprop="price" content="2,450">'));
  console.log('og:price:', await run('<meta property="product:price:amount" content="756">'));
  console.log('選んだ文字「¥1,450（税込）」:', await run('<script type="application/ld+json">{"@type":"Product","offers":{"price":"999"}}</script>','¥1,450（税込）'));
  console.log('選んだ文字「１，２００円」:', await run('','１，２００円'));
  console.log('何もない:', JSON.stringify(await run('')));
  await shop.close();
 }
 // 2) 工房ノートで受け取る
 await p.evaluate(()=>{ const st=__debug.state; st.materials.push({id:'kb',name:'北海道よつ葉バター食塩不使用',qty:450,unit:'g',price:956,unitPrice:956/450,category:'乳製品',kind:'food',priceUpdatedAt:'2026-01',buyUrl:'https://www.example-shop.jp/item/12345/'});
   st.materials.push({id:'ka',name:'アーモンドプードル',qty:1000,unit:'g',price:2200,unitPrice:2.2,category:'ナッツ',kind:'food',priceUpdatedAt:'2026-01'}); __debug.rebuildMaterialIndex(); });
 await p.evaluate(()=>{ location.hash='#kp=1080&ku='+encodeURIComponent('https://example-shop.jp/item/12345?ref=abc')+'&kt='+encodeURIComponent('よつ葉バター 450g | テストショップ'); }); await p.waitForTimeout(600);
 console.log('URL が合う材料:', await p.evaluate(()=>({open:!document.getElementById('material-modal-backdrop').hidden, name:document.getElementById('mm-name').value, price:document.getElementById('mm-price').value, banner:document.getElementById('mm-fetched').innerText.replace(/\n/g,' / '), hash:location.hash})));
 await p.evaluate(()=>document.getElementById('mm-fetched').scrollIntoView({block:'center'}));
 await p.screenshot({path:SP+'v137_modal_'+vp.width+'.png'});
 await check(p,'材料の編集（値段が届いた）');
 await p.click('#mm-save'); await p.waitForTimeout(300);
 console.log('保存→', await p.evaluate(()=>{ const a=[...document.querySelectorAll('.modal-backdrop')].filter(x=>!x.hidden).map(x=>x.innerText.split('\n')[0]); return a.join(' | '); }));
 await p.evaluate(()=>{ const y=[...document.querySelectorAll('.modal-backdrop:not([hidden]) button')].find(b=>b.textContent.trim()==='はい'); y&&y.click(); }); await p.waitForTimeout(400);
 console.log('保存した:', await p.evaluate(()=>{ const m=__debug.state.materials.find(x=>x.id==='kb'); return {price:m.price, up:m.priceUpdatedAt, url:m.buyUrl}; }));
 // 合う材料がない → 選ぶ
 await p.evaluate(()=>{ location.hash='#kp=2380&ku='+encodeURIComponent('https://shop2.example.com/p/almond-1kg')+'&kt='+encodeURIComponent('アーモンドプードル 1kg'); }); await p.waitForTimeout(500);
 console.log('合う材料がない:', await p.evaluate(()=>({picker:!document.getElementById('kp-backdrop').hidden, info:document.getElementById('kp-info').innerText.replace(/\n/g,' / '), list:document.getElementById('kp-list').innerText})));
 await p.fill('#kp-q','あーもんど'); await p.waitForTimeout(200);
 console.log('「あーもんど」で探す:', await p.evaluate(()=>document.getElementById('kp-list').innerText.replace(/\n/g,' / ')));
 await p.screenshot({path:SP+'v137_pick_'+vp.width+'.png'});
 await check(p,'どの材料の値段か選ぶ');
 await p.evaluate(()=>[...document.querySelectorAll('#kp-list button')].find(b=>b.textContent.indexOf('プードル')>=0).click()); await p.waitForTimeout(400);
 console.log('選んだ:', await p.evaluate(()=>({name:document.getElementById('mm-name').value, price:document.getElementById('mm-price').value, url:document.getElementById('mm-buyurl').value})));
 await p.click('#mm-save'); await p.waitForTimeout(300);
 await p.evaluate(()=>{ const y=[...document.querySelectorAll('.modal-backdrop:not([hidden]) button')].find(b=>b.textContent.trim()==='はい'); y&&y.click(); }); await p.waitForTimeout(400);
 console.log('覚えた URL:', await p.evaluate(()=>{ const m=__debug.state.materials.find(x=>x.id==='ka'); return m.buyUrl+' '+m.price; }));
 // 値段が読めなかったとき
 await p.evaluate(()=>{ location.hash='#kp=&ku='+encodeURIComponent('https://shop2.example.com/p/almond-1kg')+'&kt=x'; }); await p.waitForTimeout(500);
 console.log('読めなかった:', await p.evaluate(()=>({name:document.getElementById('mm-name').value, price:document.getElementById('mm-price').value, banner:document.getElementById('mm-fetched').innerText.split('\n')[0]})));
 await p.evaluate(()=>document.getElementById('mm-cancel')&&document.getElementById('mm-cancel').click());
 // 設定のカード
 await p.evaluate(()=>{ document.querySelector('.nav button[data-view="settings"]').click(); }); await p.waitForTimeout(300);
 await p.evaluate(()=>{ const h=[...document.querySelectorAll('#view-settings h3.set-head')].find(x=>x.textContent.indexOf('ショートカット')>=0); if(!h.parentNode.classList.contains('set-open')) h.click(); h.scrollIntoView(); }); await p.waitForTimeout(300);
 await p.screenshot({path:SP+'v137_set_'+vp.width+'.png'});
 await check(p,'設定（ショートカット）');
 console.log('エラー:', errs.length?errs:'なし');
 await b.close();
 }
})();
