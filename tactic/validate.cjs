// node tactic/validate.cjs [base|variants|follow|draw] writes deterministic CSVs.
const {run,list,deal,defaults,reroll,allDraw,doors,mix}=require('./load.cjs')
const fs=require('node:fs'),path=require('node:path')
function csv(name,rows){
 const keys=Object.keys(rows[0])
 fs.writeFileSync(path.join(__dirname,'results',name+'.csv'),[keys.join(','),...rows.map(r=>keys.map(k=>r[k]??0).join(','))].join('\n')+'\n')
}
const models={A:{},B:{cycle:true},C:{all:true},D:{cycle:true,cost:2}}
function draw(){
 const rows=[]
 // Five target policies on identical starting RNG streams. Repeated battles of ten rounds.
 for(const [mode,o] of Object.entries(models))for(const target of ['one','pair','bolt','shield','dodge']){
  const cfg={...defaults,...o},M={mode,target,rounds:0,start:0,found:0,rolls:0,tripleMiss:0,windows:0}
  for(let s=1;s<=10000;s++){
   const p={r:mix(s,711),draw:[],plan:[],b:[{},{},{}]}
   let prev=0
   for(let t=0;t<10;t++){
    deal(p,cfg)
    const has=i=>target==='one'?i===10:target==='pair'?i>=10:target==='bolt'?i<4:target==='shield'?i>=4&&i<8:i>=8&&i<10
    const ok=()=>target==='pair'?p.hand.filter(has).length===2:p.hand.some(has)
    M.start+=+ok();M.rounds++
    while(!ok()&&p.cost){
     if(o.all&&!p.hand.some(has))allDraw(p,cfg)
     else reroll(p,p.hand.findIndex(i=>!has(i)))
     M.rolls++
    }
    M.found+=+ok()
    prev=ok()?0:prev+1
    if(t>=2){M.windows++;M.tripleMiss+=+(prev>=3)}
   }
  }
  rows.push(M)
 }
 csv('draw',rows)
}
const variants=[
 ['A',{}],['B',models.B],['C',models.C],['D',models.D],['Cost2',{cost:2}],
 ['T2',{time:2}],['T4',{time:4}],['heal8',{heal:8}],['heal40pct',{heal:-1}],['rich',{pack:'rich'}],
 ['111',{cap:3,per:1,layout:[1,1,1]}],['222',{per:2,layout:[2,2,2]}],
 ['330',{layout:[3,3,0]}],['411',{per:4,layout:[4,1,1]}],['600',{per:6,layout:[6,0,0]}],
 ['333',{per:3,cap:9,layout:[3,3,3]}],
 ['none',{growth:'none'}],['cards',{growth:'cards'}],['coins',{growth:'coins'}],
 ['rush',{},0],['safe',{},1],['mixed',{},3],['mentor',{},4],['novice',{},5],
 ['pilot',{pilot:true,heal:5}]]
const fields='seed n team first win rooms rounds ticks packs skips rare dups timeout turns noAtk rolls swaps cost spell attack move wait carry aid coinSpell failed s0 s1 s2'.split(' ')
function batch(base){
 const rows=[],floors={},byRoom={}
 const extra=what==='follow'
 const configs=extra?[['standard',{}],['keepBolt',{policy:'keep'}],['keepShield',{policy:'keepShield'}],['keepDash',{policy:'keepStep'}],['only1T',{policy:'quick'}],['max4',{policy:'max4'}],['coins',{growth:'coins'}],['330',{layout:[3,3,0]}],['600',{layout:[6,0,0],per:6}]]:base?[['A',{}]]:variants
 for(const [model,cfg,team=2] of configs){
  const N=base?2500:100
  const score=[]
  for(let n=1;n<=4;n++){
   let won=0
   for(let i=0;i<N;i++){
    const seed=(extra?41001:base?11001:31001)+i
    function trace(r){
     for(const [out,d] of [[floors,r.floor],[byRoom,r.id]]){
      const key=[model,n,d].join('/')
      const m=out[key]??={model,n,id:d,attempts:0,clear:0,rounds:0,clearRounds:0,ticks:0,hp0:0,hp1:0,changed:0,equipped:0}
      m.attempts++;m.clear+=r.win;m.clearRounds+=r.rounds*r.win
      for(const k of ['rounds','ticks','hp0','hp1','changed','equipped'])m[k]+=r[k]
     }
     if(r.drops!==n*Math.min(14,r.floor-1+r.win))throw Error('coin count')
    }
    const result=run(seed,n,cfg,team,i%4,trace)
    if(result.packs!==Math.min(14,result.rooms)*n)throw Error('pack count')
    won+=result.win
    const item={model}
    for(const f of fields)item[f]=result[f]||0
    rows.push(item)
   }
   score.push(won)
  }
  console.log(model,'wins in each party size /',N,score)
 }
 const key=extra?'follow':base?'main':'pairs'
 csv(key,rows);csv(key+'-floors',Object.values(floors));csv(key+'-rooms',Object.values(byRoom))
}
const what=process.argv[2]||'all'
if(['all','draw'].includes(what))draw()
if(['all','base'].includes(what))batch(true)
if(['all','variants','follow'].includes(what))batch(false)
if(what==='all'){require('node:child_process').execFileSync(process.execPath,[__filename,'follow'],{stdio:'inherit'})}
