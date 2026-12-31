// The whole app is one page, so it opens without a connection. A new version is fetched in the background and used next time.
const V='rb-d7899c3bd446',ALL=['./','manifest.webmanifest','icon-180.png','icon-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(ALL.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rb-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true}).then(r=>r??fetch(e.request)))});

// Reminders (web/screens-live.js, server/push.sql). The message that wakes this file is empty: what to say was worked out by the page and lies in this cache.
// iOS takes the permission away from pages that get a message and show nothing, so something is always shown.
const LIST='./alerts',box=()=>caches.open('alerts');
addEventListener('push',e=>e.waitUntil((async()=>{const c=await box(),kept=await c.match(LIST).then(r=>r?.json()).catch(()=>null),l=kept?.list??[],date=new Date,now=date/1000,m=date.getHours()*60+date.getMinutes(),[from,to]=kept?.quiet??[0,0];
 const night=from<to?m>=from&&m<to:from>to&&(m>=from||m<to),now2=now+30,LEVELS=['low','normal','high','critical'],due=l.filter(a=>a.wake<=now2&&a.t>now-3600).sort((a,b)=>LEVELS.indexOf(a.level)-LEVELS.indexOf(b.level));   // night: the message was held up on its way, so at least without a sound. The most important one is shown last, so it lies on top
 if(due.length)await c.put(LIST,new Response(JSON.stringify({...kept,list:l.filter(a=>a.wake>now2)}))).catch(()=>{});
 const none=kept?{id:'any',title:'Nothing to do',text:'A reminder was planned for now, but it is no longer needed.',go:''}:{id:'any',title:'Rock Bottom',text:'Open the app to see your reminders.',go:''};
 for(const a of due.length?due:[none])await registration.showNotification(a.title,{body:a.text,tag:a.id,icon:'icon-180.png',silent:night||!due.length,data:{go:a.go,id:a.id}})})()));
addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data??{};e.waitUntil((async()=>{const w=(await clients.matchAll({type:'window',includeUncontrolled:true})).find(x=>new URL(x.url).pathname===new URL('./',registration.scope).pathname);if(w){w.postMessage({reminder:d});return w.focus()}return clients.openWindow('./#reminder='+encodeURIComponent(d.go??''))})())});
