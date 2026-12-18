// Replay using exactly the commands available to players, including AI assist.
// All policies see the same first door and the same pack choices per seed/seat.
const {fresh,command,fitCoins,choosePack,assist,spent}=require('./load.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const rows=['model,seed,n,win,rooms,rounds,packs,skips,timeout']
for(const layout of [[2,2,2],[3,3,0]])for(const style of ['standard','quick','skip']){
 const name=layout.join('')+'-'+style
 let won=0
 for(let i=0;i<50;i++)for(let n=1;n<=4;n++){
  const g=fresh(51001+i,n,{},i%4),doit=(id,op,i,j)=>command(g,id,{op,i,j})
  let rooms=0,packs=0,skips=0
  const slot=[]
  while(g.phase==='choose'){
   doit(0,'choose',g.options[0])
   for(const p of g.party){
    const id=p.id,copy={owned:p.owned}
    fitCoins(copy,{...g.cfg,layout})
    for(const c of p.slots.flat())doit(id,'equip',c,-1)
    copy.slots.forEach((s,k)=>s.forEach(c=>doit(id,'equip',c,k)))
    if(slot[id]>=0)doit(id,'replace',p.bag.length-1,slot[id])
    doit(id,'ready')
   }
   while(g.phase==='fight'&&g.round<=32){
    const active=g.party.filter(p=>p.hp)
    for(const p of active){
     if(spent(p)<g.cfg.time)assist(g,p.id)
     doit(p.id,'ready')
    }
    const pos=g.party.filter(p=>p.hp).map(p=>p.q)
    assert.equal(new Set(pos).size,pos.length)
   }
   if(g.phase==='win'){won++;rooms++;break}
   if(g.phase!=='reward')break
   rooms++
   for(const p of g.party){
    packs++
    const [pick,j]=style==='skip'?[-1,-1]:choosePack(p,'balance',style)
    if(pick===-1)skips++
    slot[p.id]=j
    doit(p.id,'claim',pick)
   }
  }
  assert.equal(packs,n*Math.min(14,rooms))
  rows.push([name,g.seed,n,+(g.phase==='win'),rooms,g.total,packs,skips,+(g.phase==='fight')].join(','))
 }
 console.log(name,won,'/200')
}
fs.writeFileSync(path.join(__dirname,'results','commands.csv'),rows.join('\n')+'\n')
