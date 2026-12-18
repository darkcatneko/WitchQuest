// Run only on a trusted private network. No persistence or public hosting.
const http=require('node:http'),{randomInt,randomBytes}=require('node:crypto')
const {fresh,command,assist}=require('./load.cjs')
const page=require('./build.cjs')(true)
function host(){
 const code=String(randomInt(100000,1000000))
 const seats=new Map(),streams=new Set()
 let g=null,rev=0
 const data=(id,frames,actor)=>JSON.stringify({id,actor,rev,count:seats.size,g,frames})
 function publish(frames,actor){
  rev++
  for(const x of streams)x.res.write('data: '+data(x.id,frames,actor)+'\n\n')
 }
 const server=http.createServer(async(req,res)=>{
  const reply=(status,x)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(typeof x==='string'?x:JSON.stringify(x))}
  try{
   const url=new URL(req.url,'http://localhost')
   if(req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)return reply(403,{error:'請用主機提供的網址'})
   if(req.method==='GET'&&url.pathname==='/'){
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});return res.end(page)
   }
   if(req.method==='GET'&&url.pathname==='/events'){
    const id=seats.get(url.searchParams.get('seat'))
    res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store'})
    if(id==null)return res.end('data: {"expired":true}\n\n')
    const x={res,id}
    streams.add(x);res.write('data: '+data(id)+'\n\n')
    const pulse=setInterval(()=>res.write(': ping\n\n'),15000)
    res.on('close',()=>{clearInterval(pulse);streams.delete(x)})
    return
   }
   if(req.method!=='POST'||url.pathname!=='/api')return reply(404,{error:'操作錯誤'})
   let raw=''
   for await(const chunk of req){raw+=chunk;if(raw.length>4096)return reply(413,{error:'資料過大'})}
   const b=JSON.parse(raw),a=b.a
   if(a.op==='join'){
    if(a.code!==code||g||seats.size===4)throw Error('房號錯誤、已開局或已滿')
    const seat=randomBytes(24).toString('hex')
    seats.set(seat,seats.size);publish()
    return reply(200,{seat})
   }
   const id=seats.get(b.seat)
   if(id==null)throw Error('請重新加入')
   let frames
   if(a.op==='start'){
    const c=a.cfg
    if(id!==0||seats.size<2||![2,3,4].includes(c.time)||![2,3].includes(c.cost)||![2,3,6].includes(c.per)||!Number.isSafeInteger(a.seed)||b.rev!==rev)throw Error('請確認開局設定及人數')
    g=fresh(a.seed,seats.size,{time:c.time,cost:c.cost,cycle:!!c.cycle,per:c.per},a.role)
   }else{
    if(!g||b.phase!==g.phase||b.floor!==g.floor||b.round!==g.round)throw Error('進度已更新')
    const draft=structuredClone(g)
    if(a.op==='bot')assist(draft,id)
    else frames=command(draft,id,a)
    g=draft
   }
   publish(frames,id);reply(200,data(id,frames,id))
  }catch(e){reply(409,{error:e.message})}
 })
 return {server,code}
}
if(require.main===module){
 const {server,code}=host(),port=Number(process.argv[2]||8282)
 server.listen(port,'0.0.0.0',()=>{
  console.log('Witch Quest Tactic V1 | Room code:',code)
  for(const arr of Object.values(require('node:os').networkInterfaces()))for(const i of arr)
   if(i.family==='IPv4')console.log('http://'+i.address+':'+port)
  console.log('Private LAN only. Keep this window open. Ctrl+C to stop.')
 })
}
module.exports=host
