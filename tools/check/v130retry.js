// ver.130：バックアップで Dropbox が 429 を返しても、やり直して保存できる
const {open}=require('./setup.js');
(async()=>{
 const {b,p,errs}=await open({viewport:{width:1180,height:820}});
 let n=0;
 await p.route('https://content.dropboxapi.com/2/files/upload', r=>{ n++; if(n<=2) return r.fulfill({status:429,headers:{'Retry-After':'1'},body:'{"error_summary":"too_many_write_operations/"}'}); return r.fulfill({status:200,contentType:'application/json',body:'{"rev":"abc"}'}); });
 await p.route('https://api.dropboxapi.com/**', r=>r.fulfill({status:200,contentType:'application/json',body:'{}'}));
 await p.evaluate(()=>{ localStorage.setItem('atelier_dbx_tokens', JSON.stringify({access_token:'x',refresh_token:'y',expires_at:Date.now()+3600e3})); __debug.state.dbxReady=true; });
 await p.click('.nav button[data-view="settings"]'); await p.waitForTimeout(400);
 await p.evaluate(()=>document.getElementById('btn-backup-dbx').click());
 await p.waitForTimeout(5000);
 console.log('送った回数', n, '／', await p.evaluate(()=>document.getElementById('toast').textContent));
 await p.evaluate(()=>{const t=document.getElementById('toast'); window.__tl=[]; new MutationObserver(()=>__tl.push(t.textContent)).observe(t,{childList:true,characterData:true,subtree:true});}); n=-100; await p.evaluate(()=>{document.getElementById('toast').textContent='';document.getElementById('btn-backup-dbx').click();}); await p.waitForTimeout(16000); console.log('n',n, await p.evaluate(()=>document.getElementById('btn-backup-dbx').disabled), await p.evaluate(()=>__tl));
 console.log('ずっと429:', await p.evaluate(()=>document.getElementById('toast').textContent));
 console.log('errors',errs); await b.close();
})();
