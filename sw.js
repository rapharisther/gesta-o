const V='gestacao-v11';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const CACHE_HOSTS=['fonts.googleapis.com','fonts.gstatic.com','www.gstatic.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  /* lembrete: devolve um arquivo de calendário de verdade, que o iPhone abre com "Adicionar ao Calendário" */
  if(u.origin===self.location.origin&&u.pathname.endsWith('/lembrete.ics')&&u.searchParams.has('c')){
    e.respondWith(new Response(u.searchParams.get('c'),{headers:{'Content-Type':'text/calendar; charset=utf-8','Content-Disposition':'inline; filename="lembrete.ics"','Cache-Control':'no-store'}}));return}
  /* só o próprio app, fontes e o código do Firebase vão para o cache; a sincronização passa direto */
  if(u.origin!==self.location.origin&&!CACHE_HOSTS.includes(u.hostname))return;
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
    if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(e.request,cp))}
    return res;
  }).catch(()=>u.origin===self.location.origin?caches.match('index.html'):Response.error())));
});
