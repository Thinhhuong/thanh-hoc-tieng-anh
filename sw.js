/* Nhận thông báo nhắc học, kể cả khi trang đang đóng. */
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>{
  let d={};try{d=(e.data.json()||{}).data||{}}catch(x){}
  e.waitUntil(self.registration.showNotification(d.title||"Đến giờ học tiếng Anh rồi!",{
    body:d.body||"Vào học vài phút nhé.",icon:"icon-192.png",badge:"icon-192.png",tag:"nhac-hoc",renotify:true}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{
    const c=cs.find(x=>x.url.startsWith(self.registration.scope));
    return c?c.focus():self.clients.openWindow(self.registration.scope)}));
});
