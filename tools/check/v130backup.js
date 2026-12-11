// ver.130：「今のデータをバックアップする」が成功するか（Dropbox への送信はまねる）
const {open}=require('./setup.js');
(async()=>{
 const {b,p,errs}=await open({});
 const sent=[];
 await p.route(/content\.dropboxapi\.com\/2\/files\/upload/, async r=>{ const h=r.request().headers(); sent.push({arg:h['dropbox-api-arg'], size:(r.request().postData()||'').length}); await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({rev:'abc'})}); });
 await p.route(/api\.dropboxapi\.com/, r=>r.fulfill({status:200,contentType:'application/json',body:'{}'}));
 const key=await p.evaluate(()=>{ for(let i=0;i<localStorage.length;i++){} return null; });
 await p.evaluate(k=>{ localStorage.setItem(k, JSON.stringify({access_token:'x',refresh_token:'y',expires_at:Date.now()+3600e3})); }, process.env.TK||'atelier_dbx_tokens');
 await p.click('.nav button[data-view="settings"]'); await p.waitForTimeout(500);
 await p.evaluate(()=>{ document.querySelectorAll('details,.fold-card').forEach(d=>{ if(d.tagName==='DETAILS') d.open=true; else d.classList.add('open'); }); });
 await p.evaluate(()=>document.getElementById('btn-backup-dbx').click()); await p.waitForTimeout(1500);
 const toast=await p.evaluate(()=>[...document.querySelectorAll('.toast,#toast,[class*=toast]')].map(x=>x.textContent.trim()).filter(Boolean).join(' / '));
 console.log('送った:', JSON.stringify(sent)); console.log('お知らせ:', toast);
 console.log('errors', errs); await b.close();
})();
