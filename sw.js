const C='offline-camera-v18',A=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
// 1ファイルでも欠けていると全体のインストールが失敗していたので、ファイルごとに保存する
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    if(r.mode==='navigate'){ // ページ本体: 通信できれば常に最新を使い、オフライン・通信が遅いときだけ保存済みを使う
      try{
        const res=await Promise.race([fetch(r),new Promise((_,j)=>setTimeout(j,4000))]);
        if(res.ok)c.put(r,res.clone());
        return res;
      }catch{
        return (await c.match(r,{ignoreSearch:true}))||(await c.match('./index.html'))||(await c.match('./'))||Response.error();
      }
    }
    return (await c.match(r,{ignoreSearch:true}))||fetch(r);
  })());
});
