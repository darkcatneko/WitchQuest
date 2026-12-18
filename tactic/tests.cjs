const a=require('node:assert/strict')
const {fresh,setup,enter,collect,claim,command,defaults,baseDeck,pack,choices,rank,info,order,preview,resolve,reroll,swap,deal,forecast,valid,run,reachable,cards,coins,list,planBot}=require('./load.cjs')
function fight(n=1,opt={}){
 const g=fresh(77,n,opt)
 setup(g,g.options[0]);enter(g)
 g.rule=3;g.enemies[0].q=11;g.enemies[0].aims=[51];g.enemies[0].kind=1;g.enemies[0].next=1
 return g
}
const op=(g,id,op,i,j)=>command(g,id,{op,i,j})
a.equal(cards.length,48);a.equal(coins.length,30)
for(let s=0;s<1200;s++){
 const seen=[]
 for(let f=1;f<=15;f++){
  const opts=choices(s,f,seen)
  a.equal(new Set(opts).size,f===15?1:3)
  for(const i of opts){a.ok(!seen.includes(i));a.ok(rank(i)<=2+Math.floor((f-1)/3))}
  if(f===15)a.deepEqual(opts,[30])
  seen.push(opts[(s+f)%opts.length])
  const role=s%4,b=pack(s,f,0,role,'normal').map(x=>x.key)
  a.equal(new Set(b).size,3)
  a.ok(b.every(k=>k>=11&&k<32||k>=32&&Math.floor((k-32)/4)===role||baseDeck(role).includes(k)))
 }
}
console.log('1,200 routes × 15 rooms and class pack uniqueness OK')
for(const cycle of [false,true]){
 const g=fight(4,{cycle})
 for(let j=0;j<100;j++)for(const p of g.party){
  deal(p,g.cfg)
  for(let i=0;i<3;i++)reroll(p,i)
  a.equal(new Set(p.seen).size,6)
  a.throws(()=>reroll(p,1));a.throws(()=>op(g,p.id,'all'))
 }
}
{
 const g=fight(),p=g.party[0]
 p.hand=[0,4,8]
 swap(p,0,1);a.deepEqual(p.hand,[4,0,8]);a.equal(p.cost,2)
 order(g,p,0,p.q);a.throws(()=>reroll(p,2))
 const before=structuredClone(g),f=preview(g);a.deepEqual(g,before)
 a.equal(f[0].party[0].hp,24);a.deepEqual(f,resolve(g,true).frames)
}
{
 const g=fight(2),[p,q]=g.party
 op(g,0,'order',-1,43)
 a.throws(()=>op(g,1,'order',-1,43))
 a.equal(q.plan.length,0);a.equal(q.cost,3)
 op(g,0,'ready');a.equal(g.round,1);op(g,1,'ready');a.equal(g.round,2)
 a.equal(p.q,43)
}
{
 const g=fight(),p=g.party[0]
 p.hand=[0,4,8];g.enemies[0].hp=4;g.cover[35]=4
 a.equal(valid(g,p,0,11),false);order(g,p,0,35);resolve(g)
 a.equal(g.cover[35],0)
 p.hand=[0,4,8];g.enemies[0].next=g.clock+1;g.enemies[0].aims=[p.q]
 const hp=p.hp;order(g,p,0,11);resolve(g);a.equal(g.phase,'reward');a.equal(p.hp,hp)
 a.throws(()=>collect(g));a.equal(p.owned.length,1);a.equal(p.pack.length,3)
 claim(g,p,0);a.equal(p.bag.length,1);a.throws(()=>claim(g,p,0))
 setup(g,g.options[0]);op(g,0,'equip',p.owned[0],1);op(g,0,'replace',0,0)
 a.equal(p.slots[1].length,1);a.equal(p.cards.length,12)
 enter(g);a.throws(()=>op(g,0,'equip',p.owned[0],2))
}
{
 const g=fight(2),p=g.party[0]
 g.enemies[1].hp=1;p.hand=[0,4,8];p.q=41;g.cover[33]=g.cover[25]=0
 order(g,p,0,17);resolve(g);a.equal(g.enemies[1].hp,0)
 a.equal(g.phase,'fight');a.equal(p.owned.length,0);a.equal(p.pack,undefined)
}
for(let n=1;n<=4;n++){
 const g=fresh(41,n)
 for(let f=1;f<=15;f++){
  setup(g,g.options[0]);enter(g)
  // Isolate the reward boundary; actual AI runs independently play all combat.
  g.enemies[0].hp=0;collect(g)
  for(const p of g.party){
   a.equal(p.owned.length,Math.min(14,f))
   if(f<15)claim(g,p,f%2?0:-1)
  }
 }
 a.equal(g.phase,'win');a.equal(g.party[0].bag.length,7)
}
{
 const g=fight(),p=g.party[0];p.hand=[0,4,8];p.cards[0]=31
 Object.assign(g.enemies[0],{hp:40,max:40})
 order(g,p,0,11);resolve(g);a.equal(p.carry.t,1);a.ok(!p.draw.includes(0)&&!p.hand.includes(0))
 resolve(g);a.equal(p.carry,null);a.equal(g.enemies[0].hp,19)
}
for(let n=1;n<=4;n++)for(let i=0;i<12;i++){
 const g=fight(n,{time:2+i%3,cycle:i%2===1})
 for(let t=0;t<6&&g.phase==='fight';t++){
  const risks=forecast(g),reserved=list(g.cfg.time).map(()=>new Set())
  for(const p of g.party)if(p.hp)planBot(g,p,'balance',risks,{},reserved)
  const sim=structuredClone(g),f=preview(g)
  a.deepEqual(resolve(g,true).frames,f);resolve(sim);g.log=[];a.deepEqual(sim,g)
  const live=g.party.filter(p=>p.hp)
  a.equal(new Set(live.map(p=>p.q)).size,live.length)
 }
 a.deepEqual(run(i,n),run(i,n))
}
console.log('Reroll, order, shield, tile clash, cover, lethal timing, carry, reward gate, determinism and preview parity OK')
{
 const g=fight(),p=g.party[0]
 p.hand=[8,4,10] // dash, shield, fireball
 a.deepEqual([0,1,2].map(i=>info(g,p,i).t),[0,0,3])
 a.equal(cards[23].time,1);a.equal(cards[18].time,1)
 const e=g.enemies[0];e.aims=[43];e.dmg=3;e.interval=3
 op(g,0,'order',0,43)
 a.throws(()=>op(g,0,'order',0,35))
 op(g,0,'order',1,43);op(g,0,'order',2,11)
 a.deepEqual(p.plan.map(x=>x.t),[0,0,3]);a.equal(p.cost,3)
 const f=preview(g)
 a.deepEqual(f.map(x=>x.t),[0,1,2,3])
 a.deepEqual(f[0].party[0],{q:43,hp:24,shield:3})
 a.deepEqual(f[1].party[0],{q:43,hp:24,shield:0})
 a.equal(f[3].enemies[0].hp,e.hp-12)
 a.equal(g.ticks,0);a.equal(g.clock,0)
 a.deepEqual(op(g,0,'ready'),f)
 a.equal(g.ticks,3);a.equal(g.clock,3)
 a.equal(g.round,2);a.equal(e.attacks,1)
}
{
 const g=fight(),p=g.party[0],e=g.enemies[0]
 p.hand=[10,4,8];p.hp=1;e.next=3;e.dmg=3
 op(g,0,'order',0,11)
 a.equal(preview(g)[3].party[0].hp,0)
 a.throws(()=>op(g,0,'order',-1,43))
 op(g,0,'order',1,51)
 a.equal(preview(g)[3].party[0].hp,1)
 op(g,0,'order',2,43)
 a.deepEqual(preview(g)[3].party[0],{q:43,hp:1,shield:3})
 op(g,0,'undo');op(g,0,'undo')
 a.equal(preview(g)[3].party[0].hp,0)
}
{
 const g=fight(2),[a1,b]=g.party
 a1.hand=b.hand=[8,9,4]
 op(g,0,'order',0,43)
 a.throws(()=>op(g,1,'order',0,43))
 a.equal(b.plan.length,0);a.equal(b.cost,3)
 op(g,0,'order',1,35);op(g,1,'order',0,43)
 a.deepEqual(preview(g)[0].party.map(h=>h.q),[35,43])
}
{
 const g=fight(2),[p,b]=g.party;p.hand=[8,9,4]
 op(g,0,'order',-2,0);op(g,0,'order',0,43)
 a.throws(()=>op(g,1,'order',-1,43))
 a.equal(b.plan.length,0)
 a.deepEqual(preview(g)[1].party.map(h=>h.q),[43,52])
}
{
 const g=fight(),p=g.party[0]
 p.hand=[10,8,4];p.cards[10]=31
 op(g,0,'order',0,11)
 a.throws(()=>op(g,0,'order',1,43))
 op(g,0,'ready');a.equal(p.carry.t,1)
 p.hand=[8,4,5];g.enemies[0].hp=40
 op(g,0,'order',0,43)
 op(g,0,'order',1,43)
 const f=preview(g)
 a.equal(f[0].party[0].q,51);a.equal(f[1].party[0].q,43)
 a.equal(f[1].party[0].shield,3);a.equal(f[1].enemies[0].hp,19)
}
console.log('0T before, between and after paid actions, lethal prevention, contention, carry and undo OK')
{
 const g=fresh(15,1)
 setup(g,g.options[0]);enter(g)
 for(const [i,q] of [[0,43],[2,43],[1,12]])op(g,0,'order',i,q)
 const f=preview(g)
 a.deepEqual(f[0].party[0],{hp:24,shield:3,q:43})
 a.deepEqual(f[2].party[0],{hp:24,shield:0,q:43})
 a.equal(f[3].enemies[0].hp,6)
 op(g,0,'undo');op(g,0,'undo')
 op(g,0,'order',1,12);op(g,0,'order',2,43)
 a.equal(preview(g)[2].party[0].hp,21)
}
// Room transitions never restore living players. Both reward choices revive at 1 HP.
for(const pick of [-1,0]){
 const g=fight(4)
 const hp=()=>g.party.map(p=>p.hp)
 g.party.forEach((p,i)=>p.hp=[7,0,1,24][i])
 g.enemies[0].hp=0;collect(g)
 for(const p of g.party)op(g,p.id,'claim',pick)
 a.deepEqual(hp(),[7,1,1,24])
 a.equal(g.phase,'choose')
 op(g,0,'choose',g.options[0])
 for(const p of g.party)op(g,p.id,'ready')
 a.equal(g.phase,'fight')
 a.deepEqual(hp(),[7,1,1,24])
 a.ok(g.party.every(p=>!p.ready&&p.hand.length===3))
}
{
 const g=fight(),p=g.party[0]
 p.hp=7;p.cards[0]=28;p.hand=[0,4,8];p.b[0].heal=1
 g.enemies[0].next=5
 op(g,0,'order',0,p.q);op(g,0,'ready')
 a.equal(p.hp,10) // 2 from the healing spell, 1 from the socket.
 g.enemies[0].hp=0;collect(g);op(g,0,'claim',-1)
 a.equal(p.hp,10)
}
console.log('Room HP carryover, 1 HP revival, reward skips and in-combat healing OK')
