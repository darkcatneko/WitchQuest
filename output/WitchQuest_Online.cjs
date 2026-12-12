// Run with Node.js: node output/WitchQuest_Online.cjs
"use strict";
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const vm = require("node:vm");
const { randomBytes } = require("node:crypto");

const html = fs.readFileSync(path.join(__dirname,"WitchQuest_MVP_A.html"),"utf8");
const script = new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
const network = fs.readFileSync(path.join(__dirname,"WitchQuest_Online.js"),"utf8");
const page = html.replace("</body>",'<script src="/online.js"></script></body>');
const port = Number(process.env.WITCHQUEST_PORT || 8765);
const rooms = new Map();

function engine(roles){
 const stub = () => ({innerHTML:"",insertAdjacentHTML(){}});
 const context = vm.createContext({
  witchQuestServer:true,
  document:{getElementById:stub,querySelectorAll:()=>[],querySelector:()=>null}
 });
 script.runInContext(context);
 context.command={roles};
 vm.runInContext("setup.roles=command.roles;newGame()",context);
 return context;
}
function action(context,seat,kind,arg){
 context.command={seat,kind,arg};
 return vm.runInContext("gameCommand(command.seat,command.kind,command.arg)", context,{timeout:1000});
}
function state(context,seat){
 context.command={seat};
 return JSON.parse(vm.runInContext(`JSON.stringify((()=>{
  const viewer=command.seat;
  const {players, tiles, pending, modal, exit, collapse, map, ...publicFields}=g;
  return {...publicFields,
   map:{name:map.name,layout:map.layout,edges:map.edges,halls:map.halls,returnDoors:map.returnDoors,shortcutDoors:map.shortcutDoors,
    rooms:Object.fromEntries(Object.keys(map.rooms).map(id=>[id,null]))},
   marks:[...g.marks],
   selected:viewer===g.turn?g.selected:null,
   playerTarget:viewer===g.turn?g.playerTarget:null,
   moveMode:viewer===g.turn&&g.moveMode,
   players:players.map(p=>({...p,
    hand:p.i===viewer?p.hand:[],
    deck:Array(p.deck.length).fill(null),
    discard:Array(p.discard.length).fill(null),
    bag:p.i===viewer?p.bag:[]
   })),
   tiles:Object.fromEntries(Object.entries(tiles).map(([id,t])=>[id,t.seen?
    {name:t.name,seen:true,left:t.left,station:t.station,stationUsedRound:t.stationUsedRound,lamp:t.lamp,m:t.m,loot:t.loot}:
    {name:t.scouted?t.name:"未知房間",scouted:!!t.scouted,spawn:t.scouted?t.spawn:undefined,seen:false,left:0,lamp:t.lamp,
     m:t.m.filter(m=>m.name==="搬運偶"&&m.hp>0),loot:[]} ])),
   exit:g.mystery>=36||tiles[exit].seen?exit:null,
   pending:pending?{owner:{i:pending.owner.i,role:pending.owner.role,fox:pending.owner.fox},
    p:{i:pending.p.i,role:pending.p.role},damage:pending.owner.i===viewer?pending.damage:0}:null,
   modal:modal?.craft?(viewer===g.turn?{craft:modal.craft}:{waiting:true}):
    modal?.offers?(viewer===g.turn?{offers:modal.offers}:{waiting:true}):
    modal?.removals?{removals:[{p:{i:modal.removals[0].p.i,role:modal.removals[0].p.role},
    options:modal.removals[0].p.i===viewer?modal.removals[0].options.map(x=>({id:x.id})):[]}]}:null
  };
 })())`,context,{timeout:1000}));
}
function token(){return randomBytes(24).toString("hex");}
function getRoom(id){return typeof id==="string"?rooms.get(id.toUpperCase()):undefined;}
function issue(room){
 const secret=token();
 room.seats.push({secret,role:null});
 room.version++;
 return {room:room.code,token:secret};
}
function payload(room,index){
 return {code:room.code,count:room.count,seat:index,roles:room.seats.map(p=>p.role),
  status:room.status,version:room.version,game:room.context?state(room.context,index):null};
}
function fail(status,message){throw Object.assign(new Error(message),{status});}
async function readBody(req){
 const chunks=[];
 let size=0;
 for await(const chunk of req){
  size+=chunk.length;if(size>4096)fail(413,"資料過大。");
  chunks.push(chunk);
 }
 try{return JSON.parse(Buffer.concat(chunks).toString("utf8")||"{}");}
 catch{fail(400,"無法讀取請求。");}
}
function json(res,status,data){
 res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",
  "X-Content-Type-Options":"nosniff"});
 res.end(JSON.stringify(data));
}
async function handleRequest(req,res){
 try{
  const url=new URL(req.url,"http://localhost");
  if(req.method==="GET"&&["/","/online","/local","/online.js"].includes(url.pathname)){
   const isPage=url.pathname!=="/online.js";
   res.writeHead(200,{"Content-Type":isPage?"text/html; charset=utf-8":"text/javascript; charset=utf-8",
    "Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});
   res.end(url.pathname==="/local"?html:isPage?page:network);return;
  }
  if(!["/api/create","/api/join","/api/state","/api/action"].includes(url.pathname))fail(404,"找不到頁面。");
  const isState=url.pathname==="/api/state";
  if(req.method!==(isState?"GET":"POST"))fail(405,"不支援此操作。");
  const body=isState?{}:await readBody(req);
  if(!body||typeof body!=="object"||Array.isArray(body))fail(400,"資料格式錯誤。");
  if(url.pathname==="/api/create"){
   if(![2,3].includes(body.count))fail(400,"請選擇 2 或 3 位玩家。");
   if(rooms.size>=100)fail(503,"房間已滿，請稍後再試。");
   let code;do{code=randomBytes(4).toString("hex").toUpperCase();}while(rooms.has(code));
   const room={code,count:body.count,seats:[],status:"waiting",version:0,last:Date.now()};
   rooms.set(code,room);json(res,201,issue(room));return;
  }
  const room=getRoom(isState?url.searchParams.get("room"):body.room);
  if(!room)fail(404,"找不到房間，主機可能已離線。");
  if(url.pathname==="/api/join"){
   if(room.status!=="waiting"||room.seats.length>=room.count)fail(409,"房間已滿或已開始選角。");
   json(res,201,issue(room));return;
  }
  const auth=req.headers.authorization||"";
  const seat=room.seats.findIndex(p=>"Bearer "+p.secret===auth);
  if(seat<0)fail(401,"這個瀏覽器尚未加入房間。");
  room.last=Date.now();
  if(isState){
   if(url.searchParams.get("version")===String(room.version)){res.writeHead(204,{"Cache-Control":"no-store"}).end();return;}
   json(res,200,payload(room,seat));return;
  }
  if(body.version!==room.version)fail(409,"畫面已更新，請再選一次。");
  if(room.status==="waiting"&&body.kind==="start"){
   if(seat!==0||room.seats.length!==room.count)fail(409,"房主需要等所有玩家到齊。");
   room.status="picking";
  }else if(room.status==="picking"&&body.kind==="role"){
   if(room.seats.findIndex(p=>!p.role)!==seat)fail(409,"還沒輪到你選角色。");
   if(!["法師","術士","巫女"].includes(body.arg)||room.seats.some(p=>p.role===body.arg))fail(400,"這個職業無法選擇。");
   room.seats[seat].role=body.arg;
   if(room.seats.every(p=>p.role)){
    room.context=engine(room.seats.map(p=>p.role));room.status="playing";
   }
  }else if(room.status==="playing"){
   if(typeof body.kind!=="string"||!action(room.context,seat,body.kind,body.arg))fail(409,"目前無法進行這個動作。");
  }else fail(409,"目前無法進行這個動作。");
  room.version++;json(res,200,payload(room,seat));
 }catch(err){
  if(!err.status)console.error(err);
  if(!res.headersSent)json(res,err.status||500,{error:err.status?err.message:"主機遇到錯誤，請重新整理。"});
 }
}

setInterval(()=>{
 for(const [code,room] of rooms)if(Date.now()-room.last>8*60*60*1000)rooms.delete(code);
},60000).unref();
module.exports={handleRequest};
if(require.main===module){
 const server=http.createServer(handleRequest);
 server.listen(port,"0.0.0.0",()=>{
  const actual=server.address().port;
  console.log("WitchQuest http://127.0.0.1:"+actual);
  for(const addresses of Object.values(os.networkInterfaces()))for(const addr of addresses||[]){
   if(addr.family==="IPv4"&&!addr.internal)console.log("LAN http://"+addr.address+":"+actual);
  }
 });
}
