const el=id=>document.getElementById(id)
const app=el('app'),dialog=el('dialog'),saveKey='witchquest.tactic.1'
el('ill').innerHTML=artwork()
let g=null,me=0,tool=-1,trade=-1,pocket=-1,view=-1,frameSet=[],notice,play=false
let seat='',rev=-1,roomCount=0,live=false,busy=false,wire
const tiers=['','Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','首領']
const button=(op,label,i='',cl='',disabled=false,j='')=>`<button type="button" class="${cl}" data-op="${op}" data-i="${i}" data-j="${j}" ${disabled?'disabled':''}>${label}</button>`
const num=i=>String(i).padStart(2,'0')
const html=(a,fn)=>a.map(fn).join('')
const profile=p=>letters[p.id]+' · '+roles[p.role]
const meter=(hp,max,cl='')=>`<meter class="${cl}" min="0" max="${max}" value="${hp}"></meter>`
function toast(msg){clearTimeout(notice);el('toast').textContent=msg;notice=setTimeout(()=>el('toast').textContent='',3000)}
function save(){if(!LAN&&g)try{localStorage.setItem(saveKey,JSON.stringify({g,me}))}catch{}}
function pop(title,body){
 dialog.innerHTML=`<div class="spread"><h2>${title}</h2>${button('close',icon('close'),'','mini')}</div><div class="stack">${body}</div>`
 if(!dialog.open)dialog.showModal()
}
function settings(){
 const opts=(a,sel)=>html(a,(x,i)=>`<option value="${i}" ${i===sel?'selected':''}>${x}</option>`)
 pop('新的一局',`<small>開始後會取代目前進度。相同設定和種子能重現開局。</small>
 <label class="spread">隊員人數 ${LAN?roomCount:`<select id="n">${opts(['1 人','2 人','3 人','4 人'],g?.party.length-1||0)}</select>`}</label>
 <label class="spread">首位職業<select id="role">${opts(roles,g?.party[0].role||0)}</select></label>
 <label class="spread">洗牌時機<select id="cycle">${opts(['每輪洗牌','耗盡才洗'],+!!g?.cfg.cycle)}</select></label>
 <label class="spread">每輪 Time<select id="time">${opts(['2 T','3 T','4 T'],(g?.cfg.time||3)-2)}</select></label>
 <label class="spread">每輪 Cost<select id="cost">${opts(['2 Cost','3 Cost'],(g?.cfg.cost||3)-2)}</select></label>
 <label class="spread">每槽上限<select id="per">${opts(['2 枚','3 枚','6 枚'],[2,3,6].indexOf(g?.cfg.per||3))}</select></label>
 <label class="spread">種子<input id="seed" type="number" value="${Math.floor(Math.random()*999999)}" style="width:145px"></label>
 <small>每人最多裝備 6 枚。試驗組 6／0／0 請選每槽 6 枚。</small>${button('start','開始探索','','primary')}
 <small class="bad" id="warn"></small>`)
}
function help(){
 pop('如何遊玩',`<b>01　選一扇門</b><p>每層只有一句提示。第 15 層擊敗守燈夫人即通關。</p>
 <b>02　整備</b><p>從收藏選牌再點牌庫替換。硬幣固定在施法槽，重抽和互換只移動牌。</p>
 <b>03　編排本輪</b><p>先重抽或互換，每次花 1 Cost。再點金框地格移動，或選牌再點目標。直線魔法命中第一個敵人或家具，地格魔法能越過掩體。攻擊鎖定地格，隊友不擋射線。</p>
 <p>每張牌本輪用一次。普通移動花 1T。高速閃避與護盾術花 0T，可以在開場 T0 使用，或接在剛完成的行動後，包含最後一格。0T 不能插入詠唱中途。選 T0、T1 等預演隊友和敵人的行動，紅紋代表攻擊區。時間不夠會跨輪。卷軸文字顯示基礎數值，金字為槽位加成。T1、T2 等預演會計入這些效果。撤銷可取消本輪指令，無法退回重抽。</p>
 <p>試試 0T 連段。單人魔女開種子 15 選最左門，先閃避往上一格，再對自己放盾，最後對房主放火球。切換 T0、T2、T3 查看結果。</p>
 <b>04　全員準備後同步結算</b><p>同一時刻依序移動、防禦與輔助、干涉、攻擊、追加的 0T 卷軸、敵人出手。同類先送出者先行。擊破皇冠主人立刻過關。過房時保留剩餘血量，倒下的隊員以 1 HP 復起。全隊倒下即結束。</p>
 <p>「試排」會由 AI 排入動作，含實際花費的重抽與交換，可撤銷動作自行調整。${LAN?'每人只操作自己，房主選門。':'同機多人請點選隊員切換。'}</p>`)
}
function summary(c){
 const v=c.power?(c.type==='盾'?'盾 +':c.type==='療'?'回復 +':'傷害 ')+c.power:''
 return [c.type+(c.range?' '+c.range+' 格':''),v,c.note].filter(Boolean).join(' · ')
}
function card(k,op,i,sub='',disabled=false,selected=false){
 const c=cards[k]
 return button(op,`<div class="flex">${icon(c.icon)}<b>${c.name}</b><strong>${c.time}T</strong></div><small>${summary(c)}</small>${sub}`,i,'spell '+(selected?'on':''),disabled)
}
function door(i){
 const c=['#94dfc8','#f2b581','#c7a9eb'][i],dark=['#24474b','#502a30','#40304e'][i]
 const stars=html(list(24),j=>`<circle cx="${23+(j*31%154)}" cy="${85+j*19%127}" r="${j%3?.9:1.55}" fill="${c}"/>`)
 return `<svg viewBox="0 0 200 248" aria-hidden="true"><defs>
 <linearGradient id="pane${i}" x2="0" y2="1"><stop stop-color="${c}"/><stop offset=".37" stop-color="${dark}"/><stop offset="1" stop-color="#191929"/></linearGradient>
 <radialGradient id="lamp${i}"><stop stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
 <g fill="none" stroke="#aa8564" stroke-width="1"><circle cx="100" cy="94" r="76" stroke-dasharray="1 5"/><circle cx="100" cy="94" r="67"/>
 <path d="M21 215V96Q21 49 100 7Q179 49 179 96V215" stroke="#775e5b" stroke-width="3"/>
 <path d="M31 216V95Q31 51 100 15Q169 51 169 95V216" fill="#22212d" stroke="#d5ac7c" stroke-width="2"/>
 <path d="M42 215V97Q42 56 100 27Q158 56 158 97V215Z" fill="url(#pane${i})" stroke="#dbb47d"/>
 <path d="M50 214V97Q50 60 100 35Q150 60 150 97V214 M42 101L100 173L158 101M42 182L100 115L158 182M100 34V214" stroke-opacity=".56"/>
 ${stars}<circle cx="100" cy="109" r="52" fill="url(#lamp${i})" stroke="none" opacity=".7"/>
 <circle cx="100" cy="109" r="36" stroke="#e2c894" fill="#1a1a2a"/><circle cx="100" cy="109" r="30" stroke="${c}" stroke-dasharray="2 4"/>
 <path d="${[glyph.moon,glyph.star,glyph.eye][i]}" transform="translate(78 87) scale(1.82)" stroke="${c}" stroke-linejoin="round" stroke-width="1.2"/>
 <path d="M100 0L106 14L100 24L94 14Z M95 164L100 151L105 164L100 177Z" fill="#f8d289"/>
 ${[18,182].map(x=>`<circle cx="${x}" cy="157" r="24" fill="url(#lamp${i})" stroke="none"/><path d="M${x} 108v35l-7 11 7-16-7-11" fill="${c}"/>`).join('')}
 <path d="M20 215H180L190 225H10ZM12 231H188L199 239H1Z" fill="#363040"/></g></svg>`
}
function actor(p){
 return button('seat',art('hero'+p.role)+`<span><div class="spread"><b>${profile(p)}</b><small>${p.hp}/24</small></div>${meter(p.hp,24)}
 <small>${!p.hp?'倒下':p.ready?'已確認':g.phase==='fight'?spent(p)+' / '+g.cfg.time+' T':'硬幣 '+p.owned.length}</small></span>`,p.id,'actor '+(me===p.id?'sel':''),LAN&&me!==p.id)
}
function mast(){
 return `<header><div class="brand">${icon('moon',40)}<div>魔女考驗<div class="en">Tactic　V1</div></div></div>
 <div class="flex"><b class="captain">第 ${num(g.floor)} 層</b><div class="bar">${html(list(15),i=>`<i class="${i===g.floor-1?'now':i<g.floor?'done':''}"></i>`)}</div>
 <small class="captain">${LAN?'連線 '+letters[me]:'同機 '+g.party.length+' 人'} · #${g.seed}</small></div>
 <nav>${button('help','玩法')}${button('book','牌庫')}${!LAN||me===0?button('new','新局'):''}</nav></header>`
}
const lineup=()=>`<div class="team">${html(g.party,actor)}</div>`
function opening(){
 const end=g.floor===15
 return `<div class="intro"><div class="en">✦　Floor ${num(g.floor)} / 15　✦</div><h1>${end?'最後一盞燈':'你要推開哪一扇門？'}</h1>
 <p>${LAN&&me!==0?'等待 A 選擇領域':end?'擊敗守燈夫人，為今夜畫下句點。':'每扇門只留下了一句話。選定後，全隊將進入同一個領域。'}</p></div>
 <div class="entries" ${end?'style="grid-template-columns:minmax(0,320px);justify-content:center"':''}>
 ${html(g.options,(id,i)=>`<button class="entry" data-op="choose" data-i="${id}" style="--tint:${['#224341','#513536','#413559'][i]}" ${LAN&&me!==0?'disabled':''}>${door(i)}<b class="en">${['I','II','III'][i]}</b><h3>${doors[id][1]}</h3><span class="gold">推開門　→</span></button>`)}</div>
 <div class="foot">${g.party.map(profile).join('　·　')}　／　${g.cfg.time} Time　·　${g.cfg.cost} Cost　·　${g.cfg.cycle?'耗盡才洗':'每輪洗牌'}<br>${!LAN?'點「新局」可更改人數、職業、種子及驗證參數。':''}</div>`
}
function showBook(){
 const p=g.party[me]
 pop(profile(p)+' 的牌庫',`<small>12 張 · ${g.cfg.cycle?'耗盡重洗':'每輪重洗'}${g.phase==='fight'?' · 目前牌堆 '+p.draw.length+' 張':''}</small>
 ${html(p.cards,(k,i)=>`<div><b>${cards[k].name}　${cards[k].time}T</b> <small>${g.phase==='fight'?(p.hand.includes(i)?'手上':p.carry?.card===i?'詠唱中':p.draw.includes(i)?'牌堆':'已抽過'):''}　${summary(cards[k])}</small></div>`)}
 <b>施法槽</b>${html(p.slots,(a,i)=>`<small>${i+1}　${a.map(x=>coins[x].join(' · ')).join(' ／ ')||'空'}</small>`)}`)
}
function prep(p){
 return `<div class="center"><h2>${doors[g.room][0]}　<b>${tiers[g.tier]}</b></h2><p class="gold">${rules[g.rule]}</p>
 ${lineup()}<div class="split"><div class="stack"><div class="panel stack">
 <div class="spread"><h3>${profile(p)} · 施法槽</h3><small>${p.slots.flat().length} / ${g.cfg.cap} 枚</small></div>
 ${p.owned.length?`<small>每槽最多 ${g.cfg.per} 枚。點選下方硬幣的歸屬，位置在戰鬥中固定。</small>
 ${html(p.owned,id=>`<label class="spread"><span><b>${coins[id][0]}</b> <small>${coins[id][1]}</small></span>
 <select data-coin="${id}" ${p.ready?'disabled':''}>${[-1,0,1,2].map(i=>`<option value="${i}" ${p.slots.findIndex(a=>a.includes(id))===i?'selected':''}>${i<0?'未裝備':'槽 '+(i+1)}</option>`).join('')}</select></label>`)}`:'<p>初次出發時三槽皆空。每次擊敗房主，每人取得一枚房間硬幣，下一間戰前即可裝備。</p>'}
 ${button('ready',p.ready?'取消準備':'準備戰鬥　→','','primary full')}</div>
 <div class="panel stack"><h3>收藏 · ${p.bag.length}</h3><small>${p.bag.length?'先選收藏，再選牌庫中要替換的牌。':'每過一間房，每人可從三張卷軸挑一張加入收藏。'}</small>
 ${html(p.bag,(k,i)=>card(k,'select',i,'',p.ready,i===pocket))}</div></div>
 <div class="panel stack"><div class="spread"><h3>裝備牌庫</h3><small>12 / 12</small></div><div class="grid3">${html(p.cards,(k,i)=>card(k,'replace',i,'',pocket<0||p.ready))}</div></div></div></div>`
}
function reward(p){
 return `<div class="center"><div class="intro"><div class="en">✦　Room cleared　✦</div><h1>${doors[g.room][0]}已安定</h1>
 <p>每位隊員獲得一枚 <b>◈ ${coins[g.room][0]}</b>　${coins[g.room][1]}</p></div>${lineup()}
 <section class="panel stack"><h2>${profile(p)} 的職業卡包</h2>
 ${p.ready?'已領取，等待其他隊員。':`<small>選一張加入個人收藏，或跳過。過房不自動回血，倒下的隊員以 1 HP 復起。</small>
 <div class="grid3">${html(p.pack,(v,i)=>card(v.key,'claim',i,`<strong>${['普通','少見','稀有'][v.tier]}</strong>`))}</div>
 ${button('claim','跳過卡包',-1)}`}</section></div>`
}
function timeline(p){
 const cells=list(g.cfg.time+1).map(()=>[])
 let t=0
 for(const a of [p.carry,...p.plan].filter(Boolean)){
  const miss=frameSet.some(f=>f.invalid.includes(a.order))
  for(let i=1;i<a.t;i++)cells[++t]?.push('<span>詠唱</span>')
  if(a.t)t++
  cells[t]?.push(`<span class="${miss?'miss':a.t?'':'instant'}">${spellName(p,a)}<br>${a.t?'':'0T · '}${a.k===-2?'—':cell(a.q)}</span>`)
 }
 return `<b>${letters[p.id]}</b>${html(cells,v=>'<div class="time '+(v.length?'busy':'')+'">'+(v.join('')||'·')+'</div>')}`
}
function battle(p){
 frameSet=preview(g)
 view=Math.min(view,frameSet.length-1)
 const T=g.cfg.time,at=spent(p),step=frameSet[at]
 const source=planningState(g,p,frameSet,tool),from=source.party[p.id].q
 const instant=tool>=0&&info(g,p,tool).t===0
 const f=frameSet[view]||(instant&&step?.beforeEnemy)||step||frameSet[0]
 const dangers=view>=0?f.danger:board.map(q=>frameSet.reduce((v,x)=>v+x.danger[q],0))
 const locked=p.ready||!p.hp||!step||at>T
 const block=locked||at===T||!step.party[p.id].hp||!step.enemies[0].hp
 const noInstant=locked||!(step.beforeEnemy||step).party[p.id].hp||!(step.beforeEnemy||step).enemies[0].hp
 const canAim=instant?!noInstant:!block
 const frozen=p.plan.length>0||p.ready||at>=T
 const available=!noInstant&&p.hand.some((_,i)=>!info(g,p,i).t&&!p.plan.some(a=>a.k===i))
 const verb=trade!==-1?'請在另一槽點「互換」':!canAim?available?'仍可追加 0T 卷軸':'可選 T0～T'+T+' 預演，確認後結算':tool<0?'點金框移動，或先選下方卷軸再指定目標':info(g,p,tool).c.name+' · 點選金框目標'
 const tiles=html(board,q=>{
  const j=f.party.findIndex(v=>v.q===q&&v.hp),e=f.enemies.find(v=>v.q===q&&v.hp)
  const target=canAim&&trade<0&&valid(source,p,tool,q,from)
  const cl='tile '+((col(q)+row(q))%2?'alt ':'')+(dangers[q]?'danger ':'')+(j===me?'chosen ':'')+(target?'aim':'')
  const id=j>=0?'hero'+g.party[j].role:e?e===f.enemies[0]?'boss':'enemy':f.cover[q]?q%2?'shelf':'table':''
  return `<button class="${cl}" data-op="tile" data-i="${q}" aria-label="${cell(q)}" title="${cell(q)} ${f.cover[q]?'家具 '+f.cover[q]+' HP':''}">${id?art(id):''}${j>=0||e?`<span class="pin">${e?e.hp:letters[j]+' '+f.party[j].hp+(f.party[j].shield?' +'+f.party[j].shield:'')}</span>`:''}${dangers[q]?`<span class="hit">−${dangers[q]}</span>`:''}</button>`
 })
 const hand=html(p.hand,(x,i)=>{
  const {c,t}=info(g,p,i),used=p.plan.some(a=>a.k===i),extra=spent(p)+t-T
  return `<div class="slot">${button('spell',`<div class="flex">${icon(c.icon)}<b>${c.name}</b><strong>${t}T${!block&&!used&&extra>0?' · 跨輪 '+extra+'T':''}</strong></div><small>${summary(c)}</small>
 <small class="gold">${used?'已排入':p.slots[i].map(x=>'◈ '+coins[x].join(' ')).join(' ／ ')||'◇　槽 '+(i+1)}</small>`,i,'spell '+(tool===i?'on':''),used||(t?block:noInstant))}
 <div class="flex">${button('roll','重抽 '+(p.free[i]?0:1),i,'mini',frozen||(!p.cost&&!p.free[i]))}${button('trade',trade===i?'取消':'互換',i,'mini '+(trade===i?'on':''),frozen||!p.cost)}</div></div>`
 })
 return `<div class="encounter">
 <div class="spread"><h2>${doors[g.room][0]} <b>${tiers[g.tier]}</b></h2><div>第 ${g.floor} 層　<b>回合 ${g.round}</b>　<small>累計 ${g.clock} T</small></div></div>
 <div class="arena">
 <aside class="stack"><div class="panel stack"><h3>探索隊</h3>${html(g.party,actor)}</div>
 <div class="panel stack"><h3>${icon('eye')} 領域規則</h3><p>${rules[g.rule]}</p>
 <small>擊敗皇冠主人即可過關。<br>主人以外的敵人不掉落卡包。</small></div></aside>
 <section class="stack"><div class="spread"><small>時間預演</small><div class="tabs flex">${html([-1,...list(T+1)],i=>button('view',i<0?'全輪':'T'+i,i,i===view?'on':'',i>=frameSet.length))}</div></div>
 <div class="board">${tiles}</div><div class="legend"><span class="bad">紅紋　攻擊區</span>　<b>金框　可選</b>　<strong>青色　自己</strong></div></section>
 <aside class="stack"><div class="panel stack"><h3>敵人意圖</h3>
 ${html(g.enemies,(e,j)=>e.hp?`<div><div class="spread"><b>${j?beastNames[e.kind]:'♛ 房主'} · ${cell(e.q)}</b><small>${f.enemies[j].hp}/${e.max} HP</small></div>${meter(f.enemies[j].hp,e.max,'foe')}<small>${e.next-g.clock}T 後 · ${Math.max(0,e.dmg-e.weak)} 傷　瞄準 ${e.aims.map(cell).join('、')}${e.mark?'　符 '+e.mark:''}</small></div>`:'')}</div>
 <div class="panel stack"><div class="spread"><h3>全隊行動</h3><small>紅格代表落空</small></div>
 <div class="timeline" style="grid-template-columns:18px repeat(${T+1},minmax(0,1fr))"><i></i>${html(list(T+1),i=>'<small>T'+i+'</small>')}${html(g.party,timeline)}</div>
 <small>${(view>=0?f.events:g.log.slice(-3)).join('<br>')||'等待編排'}${p.carry?'<br>跨輪詠唱 · '+spellName(p,p.carry)+' 剩 '+p.carry.t+'T':''}</small></div>
 </aside></div>
 <div class="caption">${verb}　·　${profile(p)}　<strong>Cost ${p.cost}</strong>　${Math.max(0,T-spent(p))} T 可用</div>
 <div class="hand">${hand}<div class="stack">
 <div class="flex">${button('move','移動',0,'mini '+(tool===-1?'on':''),block)}${button('wait','等待',0,'mini',block)}${button('undo','撤銷',0,'mini',!p.plan.length||p.ready)}</div>
 ${button('bot','AI 試排（花費 Cost）',0,'mini',frozen||block)}
 ${button('ready',p.ready?'取消準備':'準備完成　→',0,'primary',!p.hp)}</div></div>
 </div>`
}
function render(){
 if(!g){
  app.innerHTML=`<div class="intro"><div class="en">Witch Quest · LAN</div><h1>魔女考驗</h1>${live?`<p>席位 ${letters[me]}　·　已加入 ${roomCount} / 4 人</p>${me?'等待房主開局':button('new','開局設定','','primary',roomCount<2)}`:`<p>輸入主機顯示的六位數房號</p><input id="code" maxlength="6" inputmode="numeric"> ${button('join','加入隊伍','','primary')}`}</div>`;return
 }
 const p=g.party[me]
 let body=g.phase==='choose'?opening():g.phase==='prep'?prep(p):g.phase==='fight'?battle(p):g.phase==='reward'?reward(p):
 `<div class="intro"><div class="en">Floor ${num(g.floor)} · ${g.total} rounds · ${g.ticks} T</div>
 <h1>${g.phase==='win'?'天亮了，守燈夫人已沉睡。':'燈火熄滅，全隊倒下。'}</h1>
 <p>${g.seen.map(x=>doors[x][0]).join(' → ')}</p><br>${!LAN||!me?button('new','重新開始','','primary'):'等待房主開新局'}</div>`
 app.innerHTML=mast()+body
}
function resetUI(){tool=-1;trade=-1;pocket=-1;view=-1}
function animate(old,frames){
 if(!frames?.length)return
 play=true
 let i=frames[0].events.length?0:1
 const paint=()=>{
  if(i>=frames.length){play=false;render();return}
  const f=frames[i++]
  const boardEl=document.querySelector('.board')
  if(boardEl)boardEl.innerHTML=html(board,q=>{
   const j=f.party.findIndex(h=>h.q===q&&h.hp),e=f.enemies.findIndex(v=>v.q===q&&v.hp)
   const id=j>=0?'hero'+old.party[j].role:e>=0?e?'enemy':'boss':f.cover[q]?q%2?'shelf':'table':''
   return `<div class="tile ${f.danger[q]?'danger':''}">${id?art(id):''}</div>`
  })
  const label=document.querySelector('.caption');if(label)label.textContent='T'+f.t+'　'+f.events.join(' · ')
  setTimeout(paint,420)
 };paint()
}
function offline(a){
 const old=structuredClone(g),p=g.party[me]
 let frames
 if(a.op==='bot')assist(g,me)
 else frames=command(g,me,a)
 if(p.ready&&['ready','claim'].includes(a.op)){
  const next=g.party.find(h=>!h.ready)
  if(next)me=next.id
 }
 if(g.phase!==old.phase||g.round!==old.round)me=Math.max(0,g.party.findIndex(h=>!h.ready))
 save();resetUI()
 if(frames)animate(old,frames)
 else render()
}
async function send(a){
 try{
  if(!LAN){offline(a);return}
  if(busy)return
  busy=true
  const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({seat,a,phase:g?.phase,floor:g?.floor,round:g?.round,rev})})
  const data=await res.json()
  if(!res.ok)throw Error(data.error)
  if(data.seat){seat=data.seat;sessionStorage.setItem('tacticSeat',seat);connect()}
  else applyRemote(data)
 }catch(e){render();toast(e.message)}
 finally{busy=false}
}
function applyRemote(data){
 if(data.rev<=rev)return
 const old=g
 me=data.id;rev=data.rev;roomCount=data.count;g=data.g;live=true
 if(!old||!g||old.phase!==g.phase||old.floor!==g.floor||old.round!==g.round||data.actor===me)resetUI()
 if(old&&data.frames&&!play)animate(old,data.frames)
 else if(!play)render()
}
function connect(){
 wire?.close();wire=new EventSource('/events?seat='+encodeURIComponent(seat))
 wire.onmessage=e=>{
  const d=JSON.parse(e.data)
  if(d.expired){wire.close();sessionStorage.removeItem('tacticSeat');g=null;live=false;rev=-1;render();return}
  applyRemote(d)
 }
 wire.onerror=()=>toast('連線中斷，正在重連…')
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-op]')
 if(!b||play||busy)return
 const {op}=b.dataset,i=+b.dataset.i,j=+b.dataset.j
 if(op==='close')return dialog.close()
 if(op==='join')return send({op,code:el('code').value.trim()})
 if(op==='new')return settings()
 if(op==='help')return help()
 if(op==='book')return showBook()
 if(op==='start'){
  const v=id=>+el(id).value
  const n=LAN?roomCount:v('n')+1,seed=v('seed'),role=v('role')
  if(!Number.isSafeInteger(seed)||Math.abs(seed)>999999999){el('warn').textContent='種子限九位以內的整數';return}
  const cfg={time:v('time')+2,cost:v('cost')+2,cycle:!!v('cycle'),per:[2,3,6][v('per')]}
  dialog.close()
  if(LAN)return send({op,seed,role,cfg})
  g=fresh(seed,n,cfg,role);me=0;resetUI();save()
 }else if(op==='seat'){if(!LAN){me=i;resetUI();save()}}
 else if(op==='select')pocket=i===pocket?-1:i
 else if(op==='replace')return send({op,i:pocket,j:i})
 else if(op==='view')view=i
 else if(op==='trade'){
  if(trade>=0&&trade!==i)return send({op:'swap',i:trade,j:i})
  trade=trade===i?-1:i;tool=-1
 }else if(op==='spell'||op==='move'){
  trade=-1;tool=op==='move'||tool===i?-1:i;view=-1
 }else if(op==='tile'){
  if(!b.classList.contains('aim')){toast(cell(i)+' · 請選金框目標');return}
  return send({op:'order',i:tool,j:i})
 }else if(op==='wait')return send({op:'order',i:-2,j:0})
 else return send({op,i,j})
 render()
})
document.addEventListener('change',e=>{
 if(e.target.matches('[data-coin]'))send({op:'equip',i:+e.target.dataset.coin,j:+e.target.value})
})
if(LAN){
 seat=sessionStorage.getItem('tacticSeat')||''
 if(seat)connect()
}else{
 try{const data=JSON.parse(localStorage.getItem(saveKey));if(data?.g?.party?.[data.me])({g,me}=data)}catch{}
 if(!g)g=fresh(31)
 // Existing saves used to grant 8 HP per room. Keep actual HP and update future rewards.
 g.cfg.heal=defaults.heal
 // Migrate only uncommitted commands from the 1T version. Completed turns stay intact.
 if(g.phase==='fight')for(const p of g.party)for(const a of p.plan){
  if(a.k>=0&&a.t&&cards[p.cards[a.card]].time===0){a.t=0;p.ready=false}
 }
}
render()
