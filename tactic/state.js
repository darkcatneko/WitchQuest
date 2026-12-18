const board=list(64),col=q=>q%8,row=q=>q>>3
const dist=(a,b)=>Math.abs(col(a)-col(b))+Math.abs(row(a)-row(b))
const line=(a,b)=>col(a)===col(b)||row(a)===row(b)
const near=board.map(q=>board.filter(v=>dist(q,v)===1))
const cell=q=>String.fromCharCode(65+col(q))+(row(q)+1)
function check(v,m){if(!v)throw Error(m)}
function fresh(seed,n=1,cfg={},first=0){
 check(Number.isInteger(n)&&n>0&&n<=4&&Number.isInteger(seed)&&Number.isInteger(first)&&first>=0&&first<4,'請確認人數、職業及種子')
 const party=list(n).map(id=>{
  const role=(first+id)%4
  return {id,role,hp:24,cards:baseDeck(role),owned:[],slots:[[],[],[]],bag:[],replaced:[],ready:false}
 })
 return {seed,party,cfg:{...defaults,...cfg},floor:1,seen:[],phase:'choose',options:choices(seed,1,[]),log:[],ticks:0,total:0,serial:0}
}
function setup(g,id){
 check(g.phase==='choose'&&g.options.includes(id),'請選擇未攻略的房間')
 g.room=id;g.rule=domains[id];g.tier=rank(id);g.phase='prep'
 g.seen.push(id);g.party.forEach(p=>p.ready=false)
}
function validIndex(i,a){return Number.isInteger(i)&&i>=0&&i<a.length}
function equip(g,p,id,slot){
 check(g.phase==='prep'&&!p.ready&&p.owned.includes(id)&&Number.isInteger(slot)&&slot>=-1&&slot<3,'無法移動這枚硬幣')
 const slots=p.slots.map(a=>a.filter(x=>x!==id))
 if(slot!==-1){
  check(slots[slot].length<g.cfg.per&&slots.flat().length<g.cfg.cap,'先卸下一枚硬幣')
  slots[slot].push(id)
 }
 p.slots=slots
}
function replace(g,p,bag,i){
 check(g.phase==='prep'&&!p.ready&&validIndex(bag,p.bag)&&validIndex(i,p.cards),'無效的牌庫交換')
 ;[p.bag[bag],p.cards[i]]=[p.cards[i],p.bag[bag]]
}
function bonuses(a){
 const b={power:0,guard:0,heal:0,speed:0,range:0,free:false,step:0,support:0,echo:0,first:0,later:0,area:0,long:0,straight:0}
 for(const i of a)switch(i){
 case 0:case 14:b.heal++;break
 case 1:b.guard++;break
 case 2:b.step++;b.power++;break
 case 3:b.power++;break
 case 4:b.area+=2;break
 case 5:case 15:case 24:b.free=true;break
 case 6:b.support+=2;break
 case 7:b.range++;break
 case 8:b.first+=2;break
 case 9:case 23:b.straight+=2;break
 case 10:b.long+=2;break
 case 11:case 20:b.guard+=2;break
 case 12:case 19:case 25:b.speed++;break
 case 13:case 26:b.echo++;break
 case 16:b.range+=2;break
 case 17:b.later+=2;break
 case 18:b.power+=2;break
 case 21:b.support+=3;break
 case 22:b.later+=3;break
 case 27:b.area+=3;break
 case 28:b.heal+=2;break
 case 29:b.first+=3;break
 }
 return b
}
function collect(g){
 check(g.phase==='fight'&&g.enemies[0].hp===0,'必須擊敗主人')
 if(g.floor===15){g.phase='win';return}
 g.phase='reward'
 for(const p of g.party){
  p.owned.push(g.room);p.pack=pack(g.seed,g.floor,p.id,p.role,g.cfg.pack)
  p.ready=false
 }
}
function claim(g,p,i){
 check(g.phase==='reward'&&!p.ready&&(i===-1||validIndex(i,p.pack)),'已領取或無效的選項')
 if(i>=0)p.bag.push(p.pack[i].key)
 p.hp=Math.min(24,Math.max(1,p.hp)+(g.cfg.heal===-1?Math.ceil((24-p.hp)*.4):g.cfg.heal))
 p.ready=true
 if(g.party.every(x=>x.ready)){
  g.floor++;g.phase='choose';g.options=choices(g.seed,g.floor,g.seen)
  for(const h of g.party)h.ready=false
 }
}
function makeEnemy(g,q,kind,owner=false){
 const tier=g.tier,n=g.party.length
 const pilot=g.cfg.pilot
 const hp=owner?Math.round((tier===6?(pilot?68:57):13+g.floor*1.12+tier*1.75)*(1+(pilot?.82:.65)*(n-1))):5+tier
 const interval=owner?(tier===6?(pilot?2:3):[3,2,3,3,2][kind%5]):[3,2,4,3,3][kind%5]
 return {q,kind,owner,hp,max:hp,mark:0,weak:0,next:g.clock+interval,interval,delayed:false,attacks:0,
  dmg:owner?(pilot?3:2)+Math.ceil(tier/2)+(g.rule===9?2:0):(pilot?1:0)+Math.ceil(tier/2)}
}
function enter(g){
 check(g.phase==='prep','尚未選房')
 const n=g.party.length,s={r:mix(g.seed,2000+g.floor*40+g.room)}
 Object.assign(g,{phase:'fight',clock:0,round:0,cover:Array(64).fill(0),log:[],revived:false})
 const main=rng(s)<.5?11:12
 g.enemies=[makeEnemy(g,main,g.room%15,true)]
 const adds=(g.tier>=3?1:0)+(g.tier===6?1:0)+Math.floor(n/2)
 for(let i=0;i<adds;i++)g.enemies.push(makeEnemy(g,[17,22,9,14][i],(g.room+5+i*4)%15))
 for(const q of shuffle(s,[18,21,25,30,33,38,42,45]).slice(0,4+g.room%3))g.cover[q]=4
 for(const p of g.party){
  Object.assign(p,{q:[51,52,50,53][p.id],r:mix(g.seed,700+g.floor*5+p.id),shield:0,carry:null,
   draw:[],pets:0,amp:false,b:p.slots.map(bonuses),last:-1})
 }
 begin(g)
}
// Physical IDs are positions in a player's deck. Never return this round's discards.
function take(p){
 if(!p.draw.length)p.draw=shuffle(p,list(12).filter(i=>!p.seen.includes(i)))
 if(!p.draw.length)return -1
 const i=p.draw.pop();p.seen.push(i);return i
}
function deal(p,cfg,penalty=0){
 p.cost=cfg.cost-penalty;p.free=p.b.map(b=>b.free)
 p.seen=p.carry?[p.carry.card]:[]
 if(!cfg.cycle)p.draw=[]
 p.hand=[take(p),take(p),take(p)]
}
function reroll(p,i){
 check(!p.ready&&!p.plan.length&&validIndex(i,p.hand),'請先清空本輪規劃')
 check(p.free[i]||p.cost>0,'Cost 不足')
 const next=take(p);check(next!==-1,'本輪已看過所有可用卷軸')
 if(!p.free[i])p.cost--
 p.free[i]=false;p.hand[i]=next
}
function allDraw(p,cfg){
 check(cfg.all&&p.cost&&!p.ready&&!p.plan.length&&p.draw.length>=3,'無法全部重抽')
 p.cost--;p.hand=[take(p),take(p),take(p)]
}
function swap(p,i,j){
 check(!p.ready&&!p.plan.length&&validIndex(i,p.hand)&&validIndex(j,p.hand)&&i!==j&&p.cost>0,'請檢查 Cost 與規劃')
 ;[p.hand[i],p.hand[j]]=[p.hand[j],p.hand[i]];p.cost--
}
const mobile=q=>Number.isInteger(q)&&q>=0&&q<64
function enemy(g,q){return g.enemies.find(e=>e.q===q&&e.hp>0)}
function hero(g,q){return g.party.find(p=>p.q===q&&p.hp>0)}
function reachable(g,start,steps,dash=false){
 const seen=new Set([start]),out=[start]
 for(let d=0,pos=0;d<steps;d++){
  const end=out.length
  for(;pos<end;pos++)for(const q of near[out[pos]]){
   if(seen.has(q)||g.cover[q]||(!dash&&enemy(g,q)))continue
   seen.add(q);out.push(q)
  }
 }
 return out.slice(1).filter(q=>!enemy(g,q)&&!hero(g,q))
}
function clearLine(g,a,b){
 if(a===b||!line(a,b))return false
 const step=Math.sign(b-a)*(row(a)===row(b)?1:8)
 for(let x=a+step;x!==b;x+=step)if(g.cover[x]||enemy(g,x))return false
 return true
}
const isHit=c=>c.type==='線'||c.type==='點'||c.type==='爆'
function info(g,p,i){
 const key=p.cards[p.hand[i]],c=cards[key],b=p.b[i]
 const t=c.time===0?0:Math.max(1,c.time+(g.rule===6&&isHit(c)&&c.time>=2?1:0)-(c.time>=3?b.speed:0))
 const range=c.range+(isHit(c)?b.range:c.type==='移'?b.step:0)
 return {key,c,t,range}
}
function valid(g,p,k,q,from=p.q){
 if(!mobile(q))return false
 if(k===-2)return true
 if(k===-1)return reachable(g,from,g.rule===2?1:2).includes(q)
 const {c,range}=info(g,p,k)
 if(dist(from,q)>range)return false
 switch(c.type){
 case '移':return reachable(g,from,range,true).includes(q)
 case '盾':case '療':return q===from||!!hero(g,q)
 case '線':return clearLine(g,from,q)&&!!(g.cover[q]||enemy(g,q))
 case '遲':return !!enemy(g,q)
 case '自身':return from===q
 default:return true
 }
}
const spent=p=>p.plan.reduce((s,a)=>s+a.t,p.carry?.t||0)
function order(g,p,k,q,from=p.q){
 check(g.phase==='fight'&&p.hp>0&&!p.ready,'無法編排')
 check(Number.isInteger(k)&&k>=-2&&k<3&&(k<0||!p.plan.some(a=>a.k===k)),'該卷軸已排定')
 const t=k>=0?info(g,p,k).t:1,used=spent(p)
 check(used<g.cfg.time||used===g.cfg.time&&t===0,'沒有可用時間')
 check(valid(g,p,k,q,from),'目標無效、被遮擋或超出距離')
 p.plan.push({k,q,card:k>=0?p.hand[k]:-1,t,order:++g.serial})
}
function begin(g){
 g.round++;g.total++
 for(const p of g.party){
  p.start=p.q;p.plan=[];p.ready=p.hp===0;p.shield=0;p.seq=0;p.moved=false;p.hits=0;p.lastHit=false
  if(p.hp)deal(p,g.cfg,g.rule===13?1:0)
 }
 const living=g.party.filter(p=>p.hp)
 for(const [j,e] of g.enemies.entries()){
  if(!e.hp)continue
  const count=e.owner?Math.min(living.length,Math.ceil(g.party.length*(g.cfg.pilot?.6:.5))+(g.rule===11?1:0)):1
  const start=(g.round+j-1)%living.length
  e.aims=list(count).map(i=>living[(start+i)%living.length].q)
 }
}
function pattern(kind,a,seq){
 switch(kind){
 case 0:return [...near[a],a]
 case 1:return [a]
 case 2:return board.filter(x=>row(a)===row(x))
 case 3:return board.filter(x=>col(a)===col(x))
 case 4:return board.filter(x=>Math.abs(row(a)-row(x))===Math.abs(col(a)-col(x)))
 case 5:return board.filter(x=>line(x,a))
 case 6:return board.filter(x=>dist(x,a)<=2)
 case 7:return [a,63-a,...near[a]]
 case 8:return board.filter(x=>Math.max(Math.abs(row(a)-row(x)),Math.abs(col(a)-col(x)))<=1)
 case 9:return board.filter(x=>Math.abs(col(a)-col(x))<=1)
 case 10:return board.filter(x=>Math.abs(row(a)-row(x))<=1)
 case 11:return [a,...near[a],...near[63-a]]
 case 12:return board.filter(x=>line(a,x)||dist(x,a)===2)
 case 13:return board.filter(x=>dist(x,a)%2===0)
 case 14:return pattern(seq%2?9:10,a,seq)
 }
}
const ring=q=>col(q)===0||col(q)===7||row(q)===0||row(q)===7
// Horizontal and vertical sweeps enter from the left/top. Furniture blocks the remaining ray.
function area(e,seq=e.attacks,cover){
 if(!cover||![2,3,5].includes(e.kind))return new Set(e.aims.flatMap(q=>pattern(e.kind,q,seq)))
 const cells=new Set()
 for(const a of e.aims){
  if(e.kind!==3)for(let q=row(a)*8;q<row(a)*8+8&&!cover[q];q++)cells.add(q)
  if(e.kind!==2)for(let q=col(a);q<64&&!cover[q];q+=8)cells.add(q)
 }
 return cells
}
function forecast(g){
 const out=list(g.cfg.time).map(()=>Array(64).fill(0))
 for(const e of g.enemies)if(e.hp){
  for(let z=e.next-g.clock,i=0;z<=g.cfg.time;z+=e.interval,i++){
   if(z<1)continue
   for(const q of area(e,e.attacks+i,g.cover))out[z-1][q]+=Math.max(0,e.dmg-(i===0?e.weak:0))
  }
 }
 return out
}
