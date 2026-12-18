function wound(p,d){
 const blocked=Math.min(p.shield,d);p.shield-=blocked
 const loss=Math.min(p.hp,d-blocked);p.hp-=loss;return loss
}
function hurt(e,d){const hit=Math.min(e.hp,d);e.hp-=hit;return hit}
function heal(p,n){if(p.hp)p.hp=Math.min(24,p.hp+n)}
function spellName(p,a){return a.k===-1?'移動':a.k===-2?'等待':cards[p.cards[a.card]].name}
function priority(p,a){
 if(a.k<0)return 0
 const type=cards[p.cards[a.card]].type
 return type==='移'?0:type==='盾'||type==='療'||type==='自身'?1:type==='遲'?2:3
}
function delay(e){if(!e.delayed){e.delayed=true;e.next++}}
function resolveAction(g,p,a,t,log){
 const {k,q}=a
 if(k===-2)return true
 const key=p.cards[a.card],c=cards[key],b=p.b[k]
 const move=k<0||c.type==='移'
 if(move){
  if(!reachable(g,p.q,k<0?(g.rule===2?1:2):c.range+b.step,k>=0).includes(q))return false
  p.q=q
  if(g.rule===14&&!p.moved)wound(p,2)
  p.moved=true
  if(k<0)return true
  if(key===23)p.shield++
 }
 if(g.rule===5&&p.last===key)wound(p,2)
 p.last=key
 if(!p.hp)return false
 p.seq++
 const len=dist(p.q,q)
 if(!move&&c.type!=='自身'&&len>c.range+(isHit(c)?b.range:0))return false
 let hit=0,ok=true
 if(c.type==='盾'||c.type==='療'){
  const h=hero(g,q)
  if(!h)return false
  const n=c.power+b.support+(key===18&&p.seq===1?3:0)
  if(c.type==='盾')h.shield+=n
  else heal(h,n)
 }else if(key===4)p.amp=true
 else if(key===7)p.pets=Math.min(3,p.pets+1)
 else if(c.type==='遲'){
  const e=enemy(g,q);if(!e)return false
  delay(e);if(key===30)p.shield+=2
 }else if(isHit(c)){
  if(c.type==='線'&&!clearLine(g,p.q,q))return false
  const first=p.hits===0
  let n=c.power+b.power+(first?b.first:0)+(p.seq>1?b.later:0)+(c.time>=2?b.long:0)
  if(c.type==='線')n+=b.straight
  if(c.type==='爆')n+=b.area
  if(key===12&&p.seq===1||key===13&&p.lastHit||key===14&&t===g.cfg.time)n+=3
  if(key===8||key===43)n+=2*p.pets
  if(key===41)n+=p.pets
  if(key===15)p.shield+=2
  let multiplier=(p.amp?1.5:1)*(1+b.echo*.25)
  p.amp=false;p.hits++
  const targets=c.type==='爆'?[q,...near[q]]:[q]
  const splash=key===3||key===43?5:key===9?6:key===11||key===46?2:key===31?9:key===33?4:7
  ok=false
  for(const x of targets){
   const e=enemy(g,x)
   let d=x===q?n:splash
   if(e){
    ok=true
    if(key===16&&e.hp*2<=e.max)d+=3
    if(key===27&&e.weak)d+=4
    if(key===5||key===17||key===38||key===45)e.weak=2
    if(key===5||key===36||key===37)e.mark+=key===37?2:1
    if(key===6||key===39){d+=e.mark*(key===6?5:4);e.mark=0}
    if(key===47)delay(e)
    if((key===21||key===22)&&e.hp){
     const v=e.q+Math.sign(e.q-p.q)*(row(e.q)===row(p.q)?1:8)*(key===21?1:-1)
     if(mobile(v)&&dist(v,e.q)===1&&!g.cover[v]&&!hero(g,v)&&!enemy(g,v))e.q=v
    }
    hit+=hurt(e,Math.floor(d*multiplier))
    if(e.owner&&g.rule===7&&!g.reflect){wound(p,2);g.reflect=true}
   }else if(g.cover[x]){
    g.cover[x]=Math.max(0,g.cover[x]-Math.floor(d*multiplier));ok=true
   }
  }
 }
 p.lastHit=hit>0;p.shield+=b.guard;heal(p,b.heal)
 if(hit&&log)log.push(letters[p.id]+' '+c.name+' −'+hit)
 return ok
}
function endEffects(g){
 const a=g.enemies[0],r=g.rule
 if(r===0)a.hp=Math.min(a.max,a.hp+2)
 if(r===8&&!g.revived){
  const e=g.enemies.find(e=>!e.hp&&!hero(g,e.q)&&!enemy(g,e.q))
  if(e){e.hp=e.max;e.next=g.clock+e.interval;g.revived=true}
 }
 if(r===1&&g.round%2===0&&g.enemies.filter(e=>e.hp).length<4){
  const q=near[a.q].find(x=>!g.cover[x]&&!enemy(g,x)&&!hero(g,x))
  if(q!=null)g.enemies.push(makeEnemy(g,q,1))
 }
 const living=g.party.filter(p=>p.hp)
 for(const p of living){
  if(r===3&&living.length>1&&!living.some(h=>h!==p&&dist(h.q,p.q)<=3))wound(p,2)
  if(r===4&&!board.some(x=>g.cover[x]&&dist(x,p.q)<=2))wound(p,2)
  if(r===10&&!enemy(g,p.start)&&!hero(g,p.start))p.q=p.start
  if((r===12||r===15)&&ring(p.q))wound(p,3)
 }
}
function frame(g,events,invalid,danger){
 return {party:g.party.map(({hp,shield,q})=>({hp,shield,q})),enemies:g.enemies.map(({hp,q})=>({hp,q})),cover:g.cover.slice(),events,invalid,danger}
}
// Advance one shared timeline. Preview uses the very same function on a copy.
function resolve(g,record=false){
 check(g.phase==='fight','非戰鬥階段')
 const frames=[],queue=list(g.cfg.time+1).map(()=>[])
 g.reflect=false
 for(const p of g.party){
  if(!p.hp)continue
  let at=0
  const actions=p.carry?[p.carry,...p.plan]:p.plan
  p.carry=null
  for(const a of actions){
   at+=a.t
   if(at>g.cfg.time){p.carry={...a,t:at-g.cfg.time};break}
   queue[at].push({p,a,prio:priority(p,a)})
  }
 }
 let failed=0
 for(let t=1;t<=g.cfg.time;t++){
  g.clock++;g.ticks++
  const events=record?[]:null,invalid=[],danger=record?Array(64).fill(0):null
  if(t===1)for(const p of g.party)if(p.hp&&p.pets)hurt(g.enemies[0],p.pets*2)
  queue[t].sort((x,y)=>x.prio-y.prio||x.a.order-y.a.order)
  for(const {p,a} of queue[t]){
   if(!g.enemies[0].hp)break
   if(!p.hp||!resolveAction(g,p,a,t,events)){
    failed++;invalid.push(a.order)
    if(events)events.push(letters[p.id]+' '+spellName(p,a)+' 落空')
   }
  }
  if(g.enemies[0].hp){
   for(const e of g.enemies)if(e.hp&&e.next===g.clock){
    const squares=area(e,e.attacks,g.cover),d=Math.max(0,e.dmg-e.weak)
    if(danger)for(const x of squares)danger[x]+=d
    for(const p of g.party)if(p.hp&&squares.has(p.q)){
     const dmg=wound(p,d)
     if(events)events.push(letters[p.id]+(dmg?' 受傷 '+dmg:' 擋下攻擊'))
    }
    if(g.tier===6&&e.owner&&e.hp*2<=e.max)e.interval=g.cfg.pilot?1:2
    e.next+=e.interval;e.weak=0;e.delayed=false;e.attacks++
   }
   if(t===g.cfg.time)endEffects(g)
  }
  if(record){
   frames.push(frame(g,events,invalid,danger))
   g.log.push(...events.map(v=>'R'+g.round+' T'+t+' · '+v))
   g.log=g.log.slice(-9)
  }
  if(!g.party.some(p=>p.hp)){g.phase='loss';break}
  if(!g.enemies[0].hp){collect(g);break}
 }
 if(g.phase==='fight')begin(g)
 return {frames,failed}
}
function preview(g){return resolve(structuredClone(g),true).frames}
function fromAt(p,frames){
 const t=spent(p)
 return t&&frames.length?frames[Math.min(t,frames.length)-1].party[p.id].q:p.q
}
function makePlan(g,p,k,q){
 check(Number.isInteger(k)&&k>=-2&&k<3,"無效動作")
 const frames=preview(g),from=fromAt(p,frames)
 const state=spent(p)&&frames[spent(p)-1]
 const source=state?{...g,cover:state.cover,enemies:state.enemies,party:state.party}:g
 if(k>=0&&k<=2||k===-1){
  check(valid(source,p,k,q,from),'該格已被占用、超出射程或路徑被擋住')
 }
 // The command itself is validated on the same temporal snapshot as its preview.
 const ctx=state?{...source,serial:g.serial}:g
 order(ctx,p,k,q,from);g.serial=ctx.serial
 const a=p.plan.at(-1)
 if(priority(p,a)===0&&k!==-2){
  const after=preview(g)
  if(after.some(f=>f.invalid.includes(a.order))){p.plan.pop();throw Error('落點衝突，請重選位置')}
 }
}
function command(g,id,a){
 const p=g.party[id],{op,i,j}=a
 check(p,'沒有這個席位')
 if(op==='choose'){check(id===0,'由 A 選擇房間');setup(g,i);return}
 if(op==='claim')return claim(g,p,i)
 if(op==='equip')return equip(g,p,i,j)
 if(op==='replace')return replace(g,p,i,j)
 check(g.phase==='fight'||g.phase==='prep','此階段無法操作')
 if(op==='ready'){
  check(p.hp>0,'倒下的玩家本房暫停行動')
  p.ready=!p.ready
  if(g.party.every(x=>x.ready)){
   if(g.phase==='prep')enter(g)
   else return resolve(g,true).frames
  }
  return
 }
 check(g.phase==='fight'&&!p.ready&&p.hp,'先取消準備')
 if(op==='roll')reroll(p,i)
 else if(op==='swap')swap(p,i,j)
 else if(op==='all')allDraw(p,g.cfg)
 else if(op==='undo')p.plan.pop()
 else if(op==='order')makePlan(g,p,i,j)
 else throw Error('未知操作')
}
