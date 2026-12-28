// 21:00 mỗi ngày: ai đã bật nhắc học mà hôm nay chưa học thì gửi thông báo tới thiết bị.
// Log của GitHub Actions có thể công khai, nên chỉ in số lượng, không in tên, email hay token.
import crypto from "node:crypto";

export const dayVN=(t=Date.now())=>new Date(t+7*3600e3).toISOString().slice(0,10);
export const studied=d=>!!d&&(!!d.in||(d.xp||0)>0||(d.sec||0)>=60);
export function plain(v){
  if(!v)return null;
  if("mapValue" in v)return Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,plain(x)]));
  if("arrayValue" in v)return (v.arrayValue.values||[]).map(plain);
  if("integerValue" in v)return Number(v.integerValue);
  if("nullValue" in v)return null;
  return Object.values(v)[0];
}
export const tokensOf=u=>Object.entries(u.push||{}).filter(([,x])=>x&&x.on).map(([t])=>t);

async function call(url,opt){
  const r=await fetch(url,opt),b=await r.json().catch(()=>({}));
  return{ok:r.ok,status:r.status,b};
}
async function login(sa){
  const enc=o=>Buffer.from(JSON.stringify(o)).toString("base64url"),now=Math.floor(Date.now()/1000);
  const body=enc({alg:"RS256",typ:"JWT"})+"."+enc({iss:sa.client_email,aud:"https://oauth2.googleapis.com/token",iat:now,exp:now+3600,
    scope:"https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging"});
  const jwt=body+"."+crypto.sign("RSA-SHA256",Buffer.from(body),sa.private_key).toString("base64url");
  const r=await call("https://oauth2.googleapis.com/token",{method:"POST",body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion:jwt})});
  if(!r.ok)throw new Error("Không đăng nhập được Firebase, mã "+r.status);
  return r.b.access_token;
}
export async function run({sa,test=false,now=Date.now()}){
  const H={authorization:"Bearer "+await login(sa),"content-type":"application/json"},day=dayVN(now),users=[];
  let page="";
  do{
    const q=new URLSearchParams({pageSize:"100"});if(page)q.set("pageToken",page);
    for(const f of["name","push","days.`"+day+"`"])q.append("mask.fieldPaths",f);
    const r=await call(`https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/users?${q}`,{headers:H});
    if(!r.ok)throw new Error("Không đọc được dữ liệu học viên, mã "+r.status);
    users.push(...(r.b.documents||[]).map(d=>plain({mapValue:{fields:d.fields||{}}})));page=r.b.nextPageToken||"";
  }while(page);
  const on=users.filter(u=>tokensOf(u).length),due=on.filter(u=>test||!studied((u.days||{})[day]));
  let sent=0,dead=0,fail=0;
  for(const u of due){
    const who=String(u.name||"").trim().split(/\s+/).pop()||"Bạn";
    const data={title:`${who} ơi, đến giờ học tiếng Anh rồi!`,body:test?"Đây là thông báo thử. Nhắc học đang hoạt động.":"Hôm nay chưa học bài nào. Vào học 5 phút để giữ chuỗi ngày nhé!"};
    for(const token of tokensOf(u)){
      const r=await call(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`,{method:"POST",headers:H,
        body:JSON.stringify({message:{token,data,webpush:{headers:{Urgency:"high",TTL:"7200"}}}})});
      if(r.ok)sent++;else if(r.status===404)dead++;else{fail++;console.log("Lỗi gửi, mã "+r.status)}
    }
  }
  const out={on:on.length,due:due.length,sent,dead,fail};
  console.log(`Đã bật nhắc: ${out.on}. Cần nhắc: ${out.due}. Đã gửi: ${sent} thiết bị. Thiết bị cũ: ${dead}. Lỗi: ${fail}.`);
  return out;
}
if(process.argv[1]&&import.meta.url===new URL("file://"+process.argv[1]).href){
  if(!process.env.FIREBASE_SERVICE_ACCOUNT){console.error("Thiếu secret FIREBASE_SERVICE_ACCOUNT (xem README).");process.exit(1)}
  const sa=JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  if(process.env.HEN_GIO==="1"){
    // GitHub hay chạy trễ, nên lịch được đặt sớm rồi chờ đến đúng 21:00.
    const at=Date.parse(dayVN()+"T21:00:00+07:00"),left=at-Date.now();
    if(left>0){console.log(`Chờ ${Math.round(left/60000)} phút đến 21:00.`);await new Promise(r=>setTimeout(r,left))}
    else if(left<-90*60e3){console.log("Đã quá 22:30, bỏ qua để không làm phiền.");process.exit(0)}
  }
  const o=await run({sa,test:process.env.THU==="true"});
  if(o.fail)process.exit(1);
}
