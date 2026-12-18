// Greedy, reproducible policies. They do not inspect hidden draws or unseen pack choices.
const teams=[['rush'],['safe'],['balance'],['rush','cast','support','safe'],['balance','novice','novice','novice'],['novice']]
function value(p,key,style){
 const c=cards[key]
 let v=isHit(c)?c.power/c.time+(c.type==='線'?0:1.1)+(c.type==='爆'?.6:0):c.type==='盾'?2.7+c.power*.22:c.type==='移'?3.2:c.type==='療'?4:3
 if(key===7)v=5.3
 if(key===4||key===5||key===37||key===8||key===6)v=4.7
 if(key===2||key===1||key===0)v-=1
 if(style==='support'&&'盾療遲'.includes(c.type))v+=2
 if(style==='cast'&&c.time>1)v+=1.5
 if(style==='safe'&&'移盾'.includes(c.type))v+=1
 if(style==='rush'&&isHit(c))v+=1
 return v
}
function choosePack(p,style,policy){
 const score=k=>value(p,k,style)
 const picks=p.pack.map(x=>policy==='quick'&&cards[x.key].time!==1?-100:score(x.key))
 const best=picks.indexOf(Math.max(...picks)),deck=p.cards.map(score)
 // Keep a movement and two protection slots, except under the pure damage policy.
 const floor=style==='rush'?{}:{'移':1,'盾':2}
 let j=-1
 for(let i=0;i<12;i++){
  if(policy==='keep'&&p.cards[i]===0||policy==='keepShield'&&p.cards[i]===1||policy==='keepStep'&&p.cards[i]===2)continue
  const kind=cards[p.cards[i]].type
  if(floor[kind]&&kind!==cards[p.pack[best].key].type&&p.cards.filter(k=>cards[k].type===kind).length<=floor[kind])continue
  if((j<0||deck[i]<deck[j])&&deck[i]<picks[best])j=i
 }
 return [j<0?-1:best,j]
}
function fitCoins(p,cfg){
 p.slots=[[],[],[]]
 if(cfg.growth==='cards'||cfg.growth==='none')return
 const priority=[5,4,2,2,2,5,1,1,3,2,2,5,5,4,5,5,1,3,4,5,5,1,4,2,5,5,4,2,6,4]
 const a=p.owned.slice().sort((x,y)=>priority[y]-priority[x]).slice(0,cfg.cap)
 const pattern=cfg.layout||[2,2,2]
 for(const [i,x] of a.entries()){
  const opts=[0,1,2].filter(j=>p.slots[j].length<Math.min(pattern[j],cfg.per))
  if(!opts.length)break
  let j=opts[0]
  if(cfg.spread!==false)for(const k of opts)if(p.slots[k].length<p.slots[j].length)j=k
  p.slots[j].push(x)
 }
}
function plus(m,k,v=1){m[k]=(m[k]||0)+v}
function planBot(g,p,style,risks,m,reserved){
 const boss=g.enemies[0],R=g.cfg.time
 const novice=style==='novice',safe=style==='safe',rush=style==='rush',support=style==='support'
 const mult=novice?.17:rush?.19:safe?1.5:1
 const orig=spent(p)
 if(orig>=R)return
 plus(m,'turns')
 const needLine=!clearLine(g,p.q,boss.q),target=boss.q
 function score(i){
  const k=p.cards[p.hand[i]],c=cards[k]
  if(novice)return isHit(c)?6:2
  if(c.type==='移')return risks.some(r=>r[p.q])?3:1
  if(c.type==='盾')return !rush&&risks.some(r=>r[p.q])?3.1:1.1
  if(c.type==='療')return p.hp<17?4:1
  if(c.type==='遲')return 1
  if(k===7&&p.pets===3)return .5
  return value(p,k,style)+(c.type==='線'&&needLine?-.6:0)
 }
 // Keep offense, reroll a weak card, then use spare cost to align an attack with the best slot.
 let cost=p.cost
 for(let n=0;n<6;n++){
  const v=[score(0),score(1),score(2)],i=v.indexOf(Math.min(...v))
  if(!p.free[i]&&(!p.cost||novice&&n>=1))break
  if(v[i]>=3&&p.hand.some(x=>isHit(cards[p.cards[x]])))break
  if(p.seen.length>=12-(p.carry?1:0))break
  if(g.cfg.all&&p.cost&&p.draw.length>=3&&Math.max(...v)<3.6)allDraw(p,g.cfg)
  else reroll(p,i)
  plus(m,'rolls')
 }
 const strength=b=>b.power+b.straight*.7+b.echo*4+b.heal+b.guard+b.speed*2+b.first+b.later
 if(p.cost&&!novice){
  const v=p.hand.map((x,i)=>score(i)),b=p.b.map(strength)
  const i=v.indexOf(Math.max(...v)),j=b.indexOf(Math.max(...b))
  if(i!==j&&b[j]>b[i]&&v[i]>v[j]){swap(p,i,j);plus(m,'swaps')}
 }
 plus(m,'cost',cost-p.cost)
 if(!p.hand.some(x=>isHit(cards[p.cards[x]])))plus(m,'noAtk')
 let pos=p.q,mask=0,guard=0
 for(let t=orig;t<R;){
  let best=0,act=-2,q=pos,length=1
  function offer(v,k,x,d=1){if(v>best){best=v;act=k;q=x;length=d}}
  const danger=Math.max(0,risks[t][pos]-guard)
  const readyLine=clearLine(g,pos,target)&&dist(pos,target)<=5
  let hasAttack=false
  for(let k=0;k<3;k++){
   if(mask&(1<<k))continue
   const {key,c,t:d,range}=info(g,p,k),b=p.b[k]
   if(c.type==='移')continue
   if(isHit(c)){
    if(dist(pos,target)>range||c.type==='線'&&!clearLine(g,pos,target))continue
    hasAttack=true
    let v=c.power+(key===6||key===39?boss.mark*5:0)+(key===8?p.pets*2:0)+strength(b)
    if(key===5||key===37)v+=3
    offer(v/d+(style==='cast'&&d>=2?2:0)+(c.type==='爆'?.75:0)+(boss.hp<=c.power?2:0),k,target,d)
   }else if(c.type==='盾'){
    if(danger)offer(Math.min(c.power+b.support,danger)*1.5*mult,k,pos,d)
    if(support&&range>0)for(const ally of g.party)if(ally!==p&&ally.hp&&dist(ally.q,pos)<=range&&risks[t][ally.q])offer(5.4,k,ally.q,d)
   }else if(c.type==='療'&&p.hp<20)offer((support||safe?6:2)*mult,k,pos,d)
   else if(key===4&&!p.amp)offer(2.7,k,pos,d)
   else if(key===7&&p.pets<3)offer(4.2,k,pos,d)
   else if(c.type==='遲'&&dist(target,pos)<=range&&danger&&!boss.delayed)offer(3.7*mult,k,target,d)
  }
  if(danger||!hasAttack||g.rule===4||ring(pos)){
   let move=-1,max=g.rule===2?1:2
   for(let k=0;k<3;k++)if(!(mask&(1<<k))&&cards[p.cards[p.hand[k]]].type==='移'){move=k;max=info(g,p,k).range;break}
   const opts=reachable(g,pos,max,move!==-1)
   for(const x of opts){
    if(reserved[t].has(x)||hero(g,x)||x===p.q&&pos!==p.q)continue
    const betterLine=dist(x,target)<=5&&clearLine(g,x,target)
    const benefit=hasAttack?0:(!readyLine&&betterLine?5:Math.min(2,dist(pos,target)-dist(x,target)))
    let v=benefit+(danger-risks[t][x])*mult*1.25+(betterLine?.1:0)
    if(t+1<R)v+=(risks[t+1][pos]-risks[t+1][x])*.18
    if((g.rule===12||g.rule===15)&&ring(x))v-=3
    if(g.rule===4&&near[x].some(y=>g.cover[y]))v+=.7
    if(!hasAttack&&!readyLine&&betterLine)v+=1
    if(v>0)offer(v,move,x,move<0?1:info(g,p,move).t)
   }
  }
  if(act===-1||act>=0&&cards[p.cards[p.hand[act]]].type==='移'){
   pos=q;reserved[t].add(q);plus(m,'move')
  }
  if(act>=0){
   mask|=1<<act;plus(m,'s'+act);plus(m,'spell')
   if(p.slots[act].length)plus(m,'coinSpell')
   const c=cards[p.cards[p.hand[act]]]
   if(c.type==='盾'&&q===pos)guard+=c.power
   if(isHit(c))plus(m,'attack')
   if(length+t>R)plus(m,'carry')
   if(q!==pos&&'療盾'.includes(c.type))plus(m,'aid')
  }
  if(act===-2)plus(m,'wait')
  order(g,p,act,q,p.plan.length?p._pos:p.q)
  p._pos=pos
  t+=length
 }
 delete p._pos
}
function run(seed,n,opt={},team=2,first=0,trace=null){
 const g=fresh(seed,n,opt,first),cfg=g.cfg
 const m={seed,n,team,first,win:0,rooms:0,rounds:0,ticks:0,packs:0,skips:0,rare:0,dups:0,timeout:0}
 const styles=g.party.map(p=>teams[team][p.id%teams[team].length])
 for(let f=1;f<=15;f++){
  // The policy only sees shuffled hint positions; it never reads a hidden room ID before choosing.
  setup(g,g.options[0])
  for(const p of g.party)fitCoins(p,cfg)
  enter(g)
  const hp0=g.party.reduce((x,p)=>x+p.hp,0)
  while(g.phase==='fight'&&g.round<=32){
   const risk=forecast(g),reserve=list(cfg.time).map(()=>new Set())
   for(const p of g.party)if(p.hp)planBot(g,p,styles[p.id],risk,m,reserve)
   plus(m,'failed',resolve(g).failed)
  }
  const timeout=g.phase==='fight'
  if(timeout)m.timeout=1
  const win=g.phase==='reward'||g.phase==='win'
  const hp1=g.party.reduce((x,p)=>x+p.hp,0)
  if(trace)trace({floor:f,id:g.room,tier:g.tier,win:+win,rounds:Math.min(g.round,32),ticks:g.clock,hp0,hp1,remaining:g.enemies[0].hp,
   drops:g.party.reduce((x,p)=>x+p.owned.length,0),changed:g.party.reduce((x,p)=>x+p.replaced.length,0),equipped:g.party.reduce((x,p)=>x+p.slots.flat().length,0)})
  if(!win)break
  m.rooms++
  if(g.phase==='win'){m.win=1;break}
  for(const p of g.party){
   m.packs++;m.rare+=p.pack.filter(x=>x.tier===2).length
   const [choice,i]=choosePack(p,styles[p.id],cfg.policy)
   if(choice<0||cfg.policy==='max4'&&p.replaced.length>=4||cfg.growth==='none'||cfg.growth==='coins'){m.skips++;claim(g,p,-1)}
   else{
    if(p.cards.includes(p.pack[choice].key))m.dups++
    claim(g,p,choice)
    if(!p.replaced.includes(i))p.replaced.push(i)
    ;[p.cards[i],p.bag[p.bag.length-1]]=[p.bag.at(-1),p.cards[i]]
   }
  }
 }
 m.rounds=g.total-m.timeout;m.ticks=g.ticks
 return m
}
// Optional assisted play. Only the requesting seat is changed.
function assist(g,id){
 const p=g.party[id]
 check(g.phase==='fight'&&p.hp&&!p.ready&&!p.plan.length&&spent(p)<g.cfg.time,'請先清空行動')
 const sim=structuredClone(g),x=sim.party[id]
 const f=preview(g),reserved=list(g.cfg.time).map((_,t)=>new Set((f[t+1]?.party||[]).filter((h,i)=>i!==id&&h.hp).map(h=>h.q)))
 planBot(sim,x,'balance',forecast(sim),{},reserved)
 // Replay the proposed plan against existing teammates. Preserve paid draws.
 const actions=x.plan.splice(0)
 for(const a of actions){
  try{makePlan(sim,x,a.k,a.q)}
  catch{if(a.t>0)makePlan(sim,x,-2,0)}
 }
 Object.assign(p,x);g.serial=sim.serial
}
