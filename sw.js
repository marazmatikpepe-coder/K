const C='k1';
self.addEventListener('install',()=>skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||!(r.url.startsWith(location.origin)||r.url.includes('gstatic.com/firebasejs')))return;
e.respondWith(fetch(r).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put(r,y));return x}).catch(()=>caches.match(r)))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():clients.openWindow('./')))});
self.addEventListener('push',e=>{const d=e.data.json().data;e.waitUntil(registration.showNotification(d.title,{body:d.body,tag:d.title,icon:'icons/192.png',vibrate:[200,100,200]}))});
