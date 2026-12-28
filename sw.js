/* Nhận thông báo nhắc học, kể cả khi trang đang đóng. */
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>{
  let d={};try{d=(e.data.json()||{}).data||{}}catch(x){}
  const mood=["vui","buon","ngu"].includes(d.mood)?d.mood:"vui";
  e.waitUntil(self.registration.showNotification(d.title||"5 phút tiếng Anh nhé? 🎧",{
    body:d.body||"Mình đang đợi bạn đó.",icon:`hannie-${mood}.png`,badge:"hannie-badge.png",tag:"nhac-hoc",renotify:true,
    vibrate:[120,60,120],actions:[{action:"hoc",title:"Học ngay"},{action:"sau",title:"Để sau"}]}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  if(e.action==="sau")return;
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{
    const c=cs.find(x=>x.url.startsWith(self.registration.scope));
    return c?c.focus():self.clients.openWindow(self.registration.scope)}));
});
