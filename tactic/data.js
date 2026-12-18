// All numbers in this file are V1 playtest parameters.
const roles=['魔女','術士','巫女','星術師']
const cards=[]
function spell(name,time,type,range,power,note='',icon='star'){
 cards.push({name,time,type,range,power,note,icon})
}
spell('魔力放出',1,'線',5,4)
spell('護盾術',0,'盾',1,3,'自己或相鄰隊友','shield')
spell('高速閃避',0,'移',3,0,'可穿越敵人，不能穿牆','step')
spell('火球術',3,'爆',5,12,'鄰格 5 傷','flame')
spell('增幅詠唱',1,'自身',0,0,'下次傷害 ×1.5，可跨輪','star')
spell('虛弱符',1,'點',4,2,'貼符，下次敵攻 −2','seal')
spell('引爆符',1,'點',4,2,'每枚符印 +5，消耗所有符印','seal')
spell('式神・紙人',2,'自身',0,0,'每輪初攻擊主人 2，最多三隻','eye')
spell('式神・令',1,'點',4,2,'每隻紙人 +2','seal')
spell('星辰墜落',2,'爆',4,6,'鄰格 6 傷','burst')
spell('時間干涉',1,'遲',5,0,'本次敵攻延後 1T，限一次','rotate')
// Class packs share common spells. Each class also offers its two starting signatures and four specialties.
spell('散射彈',1,'爆',3,3,'鄰格 2 傷','burst')
spell('起手彈',1,'線',5,3,'本輪第一道法術 +3')
spell('接續彈',1,'線',5,3,'前一道法術造成傷害時 +3')
spell('收尾彈',1,'線',6,4,'輪末完成 +3')
spell('護盾彈',1,'線',4,3,'施法後自身 +2 盾','shield')
spell('補刀彈',1,'線',5,4,'目標半血以下 +3')
spell('冷卻彈',1,'線',5,3,'下次敵攻 −2','seal')
spell('前置結界',1,'盾',0,3,'本輪第一道法術 +3 盾','shield')
spell('掩護結界',1,'盾',5,5,'可選遠處的隊友','shield')
spell('急救微光',2,'療',4,4,'回復一名存活隊員','heal')
spell('鈍頭彈',1,'線',4,4,'擊退一格','arrow')
spell('引力彈',1,'線',5,4,'拉近一格','swirl')
spell('疾風步',1,'移',4,0,'移動後 +1 盾','step')
spell('雷擊術',2,'點',5,9)
spell('穿心槍',2,'線',7,11)
spell('月蝕',3,'爆',6,14,'鄰格 7 傷','moon')
spell('破影彈',1,'點',4,3,'目標虛弱時 +4')
spell('晨光',1,'療',3,2,'回復一名存活隊員','heal')
spell('折光壁',2,'盾',4,9,'可選遠處的隊友','shield')
spell('靜止刻印',1,'遲',7,0,'延後 1T，限一次。自身 +2 盾','rotate')
spell('隕石術',4,'爆',7,21,'鄰格 9 傷，可跨輪','flame')
spell('燭火',1,'點',4,4,'','flame')
spell('灼地',2,'爆',5,8,'鄰格 4 傷','flame')
spell('焚心',1,'線',6,6,'','flame')
spell('白焰',3,'爆',7,17,'鄰格 7 傷','flame')
spell('血符',1,'線',5,4,'貼一枚符','seal')
spell('重印',2,'點',5,7,'貼兩枚符','seal')
spell('縛咒',1,'點',5,4,'下次敵攻 −2','seal')
spell('葬印',2,'點',6,10,'每枚符印 +4，消耗所有符印','seal')
spell('淨禮',1,'盾',3,4,'','shield')
spell('驅邪',1,'點',4,3,'每隻紙人 +1','seal')
spell('巫祝',1,'療',5,3,'回復一名存活隊員','heal')
spell('百鬼夜行',2,'爆',5,8,'每隻紙人 +2，鄰格 5 傷','eye')
spell('微星',1,'點',5,4)
spell('銀河',2,'線',7,10,'下次敵攻 −2')
spell('星環',1,'爆',4,4,'鄰格 2 傷','burst')
spell('日蝕',3,'點',7,17,'延後 1T，限一次','moon')
const coins=[
 ['血袋','施法回復 1 HP'],['鈕扣','施法 +1 盾'],['皮鞋','移動卷軸多一格，攻擊 +1'],['薄刃','攻擊 +1'],['火柴','範圍中心 +2 傷'],['木馬','本槽首次重抽免費'],
 ['紅線','盾與治療 +2'],['銀匙','攻擊射程 +1'],['面具','首道攻擊 +2'],['蠟印','直線 +2 傷'],['指針','2T 以上攻擊 +2 傷'],['羽毛','施法 +2 盾'],
 ['懷錶','3T 以上縮短 1T'],['鏡片','攻擊 +25%'],['禱文','施法回復 1 HP'],['紙鶴','本槽首次重抽免費'],['琴鍵','攻擊射程 +2'],['餘燼','第二道起攻擊 +2'],
 ['王冠','攻擊 +2'],['午後','3T 以上縮短 1T'],['玻璃眼','每次施法 +2 盾'],['黑紗','盾與治療 +3'],['剪影','第二道起攻擊 +3'],['細針','直線 +2 傷'],
 ['客票','本槽首次重抽免費'],['沙漏','3T 以上縮短 1T'],['幕布','攻擊 +25%'],['殘月','範圍中心 +3 傷'],['藤環','施法回復 2 HP'],['遺書','首道攻擊 +3']]
const rules=[
 '輪末主人恢復 2 HP','每逢偶數輪結束召喚玩偶，場上最多 4 名敵人','普通移動限 1 格',
 '輪末與同伴距離都大於 3 時受 2 傷，獨行者豁免','輪末遠離家具超過 2 格受 2 傷','連續施放同名法術時受 2 傷',
 '本房 2T 以上的攻擊延長 1T','每輪第一次命中主人反射 2 傷','首名倒下的隨從輪末復活一次',
 '主人攻擊時傷害 +2','輪末生還者返回起點，位置被占用則留下','每輪開始，主人瞄準額外一名隊員',
 '輪末站在外圈受 3 傷','每輪可用 Cost −1','每輪第一次移動時受 2 傷',
 '燈滅時，外圈受 3 傷。夫人半血時連擊加快。']
const doors=[
 ['白色病床','醫生說，明天就能出院。'],['等待玩伴的孩子','桌邊又拉開了一張椅子。'],['不許奔跑的走廊','把你的腳步聲留在門外。'],['冷藏庫','裡面的肉還有心跳。'],['守火人的晚餐','壁爐旁總有一個空位。'],['木馬劇團','它們只記得最後一個動作。'],
 ['母親的縫紉室','她最怕孩子走散。'],['永不散席的晚宴','客人，請留在桌邊。'],['沒有觀眾的舞台','請勿重演昨天的節目。'],['焚書室','每一頁燒完，它就多一口氣。'],['逆行的月台','誰也趕不上這班列車。'],['失重書庫','離扶手太遠，便會往上墜落。'],
 ['停止的鐘樓','長針走了三次，短針才肯動。'],['鏡中的另一人','第一道裂痕也會留在你身上。'],['無人的禮拜堂','第一位死者有權再次禱告。'],['千紙塚','摺好的鳥會替它療傷。'],['失聲的琴房','只有最長的音符會遲到。'],['灰燼畫室','第一筆顏料要用自己的血。'],
 ['無頭處刑場','落下來的重量多了一顆頭。'],['永遠的下午三點','最後，我們都回到原地。'],['不存在的第四個人','照片裡多了第二個準星。'],['黑紗舞會','相隔太遠，紅線就會收緊。'],['剪影戲院','謝幕後，影子會替你歸位。'],['刺繡標本室','第一根斷針又接上了。'],
 ['第十三位客人','靠牆的座位留給死人。'],['吞噬明日的巨獸','它先吃掉了你的一次選擇。'],['沒有出口的劇院','第一步的票價是血。'],['紅月溫室','窗邊的花會啃食月光。'],['倒生的樹','根鬚從你的口袋穿過。'],['最後的收件人','郵差會從兩個方向來。'],
 ['守燈夫人的寢宮','她把十四扇門的影子縫在裙襬上。']]
const domains=[0,1,2,0,4,5,3,4,5,0,6,4,6,7,8,0,6,7,9,10,11,3,10,8,12,13,14,12,13,11,15]
const beastNames=['燈蛾','獵犬','刀客','縫屍者','提燈童','獄卒','報喪鳥','鏡像','修士','劊子手','擺鐘','幽靈','宴客','盲蛇','提線人']
const rank=id=>1+Math.floor(id/6)
const letters='ABCD'
const baseDeck=role=>[0,0,0,0,1,1,1,1,2,2,3+2*role,4+2*role]
const defaults={time:3,cost:3,cycle:false,all:false,cap:6,per:3,heal:8,pack:'normal',growth:'both'}
function rng(s){
 let t=s.r=(s.r+0x6D2B79F5)>>>0
 t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61)
 return ((t^t>>>14)>>>0)/4294967296
}
function mix(a,b){let x=Math.imul(a^b,0x45d9f3b);x=Math.imul(x^x>>>16,0x45d9f3b);return (x^x>>>16)>>>0}
function shuffle(s,a){
 for(let i=a.length-1;i>0;i--){let j=(rng(s)*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const list=n=>Array.from({length:n},(_,i)=>i)
function choices(seed,floor,seen){
 if(floor===15)return [30]
 const r={r:mix(seed,100+floor)},band=Math.floor((floor-1)/3)
 const pool=shuffle(r,list(30).filter(i=>!seen.includes(i)&&rank(i)<=Math.min(5,band+2)))
 // Always offer a room in the current tier or easier. No tier 3+ in the first three floors.
 const likely=pool.filter(i=>rank(i)===band+1||rank(i)===band+2)
 const fixed=pool.find(i=>rank(i)===band+1)??pool.find(i=>rank(i)<=band+1)
 return shuffle(r,Array.from(new Set([fixed,...likely,...pool])).slice(0,3))
}
function pack(seed,floor,id,role,mode){
 const x=32+role*4,s={r:mix(seed,500+floor*5+id)}
 const pools=[[11,12,13,14,15,16,17,18,19,21,22,23,27,28,3+role*2,x],
 [20,24,25,26,29,30,4+role*2,x+1,x+2],[31,x+3]]
 const result=[]
 for(let i=0;i<3;i++){
  const n=rng(s),rare=mode==='rich'?0.1:0.05
  let tier=n<rare?2:n<(mode==='rich'?0.4:0.30)?1:0
  if(!pools[tier].length)tier=1
  const a=pools[tier],key=a.splice(Math.floor(rng(s)*a.length),1)[0]
  result.push({key,tier})
 }
 return result
}
