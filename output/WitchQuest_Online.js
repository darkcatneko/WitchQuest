"use strict";
(() => {
 const query=new URLSearchParams(location.search);
 const invited=(query.get("room")||"").toUpperCase();
 let room=/^[0-9A-F]{8}$/.test(invited)?invited:"";
 let token=room?sessionStorage.getItem("witchquest:"+room)||"":"";
 let latest=null,busy=false,fault="",timer;
 const heading=document.querySelector("header");
 const notice=document.createElement("p");
 notice.className="status";notice.setAttribute("role","status");heading.after(notice);
 const setNotice=message=>{fault=message;notice.textContent=message;notice.hidden=!message;};
 setNotice("");

 async function request(route,body){
  const headers={};
  if(token)headers.Authorization="Bearer "+token;
  if(body)headers["Content-Type"]="application/json";
  const response=await fetch(route,{method:body?"POST":"GET",headers,
   body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(5000)});
  if(response.status===204)return null;
  const data=await response.json();
  if(!response.ok)throw Object.assign(new Error(data.error||"連線失敗。"),{status:response.status});
  return data;
 }
 function invite(){
  const link=new URL(location.pathname,location.origin);
  link.searchParams.set("room",room);
  return link.href;
 }
 function entry(){
  g=null;online=null;
  $("reset").hidden=true;
  $("app").innerHTML=`<section class="panel choose stack"><h2>${room?"加入房間":"連線多人測試"}</h2>
  <p>${room?"房間 "+room+" · 進入後等房主開始選角。":"建立 2～3 人房間，將網址分享給其他玩家。"}</p>
  ${room?'<div><button class="primary" id="join-room">加入房間</button></div>':
   '<label>玩家人數 <select id="online-count"><option value="2">2 人</option><option value="3">3 人</option></select></label><div><button class="primary" id="create-room">建立房間</button></div>'}
  </section>`;
  const button=$("join-room")||$("create-room");
  button.onclick=async()=>{
   button.disabled=true;
   try{
    const data=await request(room?"/api/join":"/api/create",room?{room}:{count:Number($("online-count").value)});
    room=data.room;token=data.token;
    sessionStorage.setItem("witchquest:"+room,token);
    history.replaceState(null,"",invite());
    setNotice("");await poll();
   }catch(error){setNotice(error.message);button.disabled=false;}
  };
 }
 function invitePrompt(){
  const existing=document.querySelector(".overlay");
  if(existing)return;
  overlay('<h2>房間邀請網址</h2><p>把這個網址傳給其他玩家，讓他們加入同一局。</p><input id="invite-link" aria-label="邀請網址" readonly><div class="row"><button id="invite-copy" class="primary">複製網址</button><button id="invite-close">關閉</button></div>');
  const input=$("invite-link");input.value=invite();input.focus();input.select();
  $("invite-copy").onclick=async()=>{
   try{await navigator.clipboard.writeText(input.value);$("invite-copy").textContent="已複製";}
   catch{input.select();$("invite-copy").textContent="已選取，請按 Ctrl＋C";}
  };
  $("invite-close").onclick=()=>document.querySelector(".overlay")?.remove();
 }
 async function act(kind,arg){
  if(busy||!latest)return;
  busy=true;
  try{
   const data=await request("/api/action",{room,kind,arg,version:latest.version});
   setNotice("");apply(data);
  }catch(error){
   setNotice(error.message);
  }finally{busy=false;}
 }
 function lobby(data){
  const isPicking=data.status==="picking", next=data.roles.indexOf(null);
  const seats=Array.from({length:data.count},(_,i)=>`<span class="pill">玩家 ${i+1}${data.seat===i?"（你）":""} · ${data.roles[i]||(i<data.roles.length?"已加入":"等待加入")}</span>`).join("");
  $("app").innerHTML=`<section class="panel choose stack"><h2>${isPicking?"依序選角":"等待玩家"} · ${data.code}</h2><div class="pills">${seats}</div>
  ${isPicking?`<p>${next===data.seat?"輪到你選角色。":"等待玩家 "+(next+1)+" 選角色。"}</p>
  <div class="choices">${Object.entries(roles).map(([role,info])=>`<button class="choice" data-online-role="${role}" ${disable(next!==data.seat||data.roles.includes(role))}><strong>${role}</strong><small>${info.intro}</small></button>`).join("")}</div>`:
  `<p>已加入 ${data.roles.length} / ${data.count} 人。</p>${data.seat===0?`<div><button id="lobby-start" class="primary" ${disable(data.roles.length!==data.count)}>開始選角</button></div>`:"<p>等房主開始選角。</p>"}`}
  </section>`;
  on("[data-online-role]",el=>act("role",el.dataset.onlineRole));
  if($("lobby-start"))$("lobby-start").onclick=()=>act("start");
 }
 function apply(data){
  if(!data||latest&&data.version<latest.version)return;
  latest=data;
  $("reset").hidden=false;$("reset").textContent="邀請網址";$("reset").onclick=invitePrompt;
  if(!data.game){lobby(data);return;}
  online={seat:data.seat,room:data.code,act};
  g=data.game;loadMap(g.map);g.marks=new Set(g.marks);render();
 }
 async function poll(){
  clearTimeout(timer);
  if(!room||!token)return;
  try{
   if(!busy){
    const version=latest?"&version="+latest.version:"";
    const data=await request("/api/state?room="+room+version);
    if(fault==="主機暫時無法連線，正在重試。")setNotice("");
    apply(data);
   }
  }catch(error){
   if(error.status===401||error.status===404){
    sessionStorage.removeItem("witchquest:"+room);token="";latest=null;
    if(error.status===404){room="";history.replaceState(null,"",location.pathname);}
    setNotice(error.message);entry();return;
   }
   setNotice("主機暫時無法連線，正在重試。");
  }
  timer=setTimeout(poll,375);
 }
 if(token){$("app").innerHTML="<p>正在重連房間…</p>";poll();}else entry();
})();
