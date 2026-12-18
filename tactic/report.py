"""Build an offline Traditional Chinese report from Tactic CSVs (Python 3.9+ and Node)."""
import csv
import json
import statistics
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parent
def read(name):
    with (root / 'results' / (name + '.csv')).open(encoding='utf8') as f:
        return [{k: int(v) if k not in ('mode','model','target') else v for k,v in row.items()} for row in csv.DictReader(f)]
main, pairs, follow, commands, draw, floors, rooms = map(read,
    ('main','pairs','follow','commands','draw','main-floors','main-rooms'))
doors = json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./load.cjs').doors))"], cwd=root))
def pick(a, **tags):
    return [r for r in a if all(r[k] == v for k,v in tags.items())]
def total(a, k):
    return sum(r[k] for r in a)
def pct(x, y):
    return f'{x/y:.2%}' if y else '—'
def rate(a):
    return pct(total(a,'win'),len(a))
def bar(x):
    return f'<span class="gauge"><i style="width:{x:.3%}"></i></span> {x:.1%}'
def table(headers, rows):
    s = '<div class="table"><table><thead><tr>' + ''.join(f'<th>{k}</th>' for k in headers.split()) + '</tr></thead><tbody>'
    for row in rows:
        s += '<tr>' + ''.join(f'<td>{v}</td>' for v in row) + '</tr>'
    return s+'</tbody></table></div>'
def variant(data, opts):
    rows = []
    base = pick(data,model=opts[0][0])
    for tag,label in opts:
        a = pick(data,model=tag)
        assert len(a)==len(base)
        assert all((i['seed'],i['n'])==(j['seed'],j['n']) for i,j in zip(a,base))
        wins = total(a,'win')
        up = sum(i['win']>j['win'] for i,j in zip(a,base))
        down = sum(i['win']<j['win'] for i,j in zip(a,base))
        rows.append([label, f'{wins} / {len(a)}',bar(wins/len(a)),f"{middle(a,'rooms'):g}", f'+{up} / −{down}' if tag!=opts[0][0] else '基準',
                     pct(total(a,'skips'),total(a,'packs'))])
    return table('策略 通關局 通關率 過關層數中位 逆轉勝／負 跳包率',rows)
winners = pick(main,win=1)
def middle(rows,field):
    return statistics.median(r[field] for r in rows) if rows else '—'
cleared = middle(main,'rooms')
groups=[]
for n in range(1,5):
    a = pick(main,n=n)
    w = pick(a,win=1)
    boss = total(pick(floors,id=15,n=n),'attempts')
    groups.append([str(n)+' 人',len(a),boss,len(w),rate(a),pct(len(w),boss),middle(w,'rounds')])
def groupby(data,idx):
    a = pick(data,id=idx)
    play,clear = total(a,'attempts'),total(a,'clear')
    heads = sum(r['attempts']*r['n'] for r in a)
    return [f'{play:,}',f'{clear:,}',bar(1-clear/play),f"{total(a,'clearRounds')/clear:.2f}" if clear else "—",f"{total(a,'hp0')/heads:.1f}",f"{total(a,'changed')/heads:.1f}"]
floor_table = table('樓層 抵達 過關 當層失敗率 過關輪數 入場血量 已換牌位', [[f'{i:02}']+groupby(floors,i) for i in range(1,16)])
room_table = table('領域 危險 抵達 過關 房間失敗率 過關輪數 入場血量 已換牌位',
    [[name,1+i//6]+groupby(rooms,i) for i,(name,_) in enumerate(doors)])
draws=[]
for mode,label in zip('ABCD',['A 每輪重洗 · 3','B 耗盡才洗 · 3','C 允許全重抽 · 3','D 耗盡才洗 · 2']):
    a = pick(draw,mode=mode)
    one = a[0]
    draws.append([label]+[pct(r['found'],r['rounds']) for r in a]+[pct(one['tripleMiss'],one['windows'])])
assert all(len(x)==y for x,y in [(main,10000),(pairs,10000),(follow,3600),(commands,1200)])
assert not total(main,'timeout')
assert all(r['packs']==r['n']*min(14,r['rooms']) for a in [main,pairs,follow,commands] for r in a)
boss = pick(floors,id=15)
arrivals = total(boss,'attempts')
figures = []
for i in range(1,16):
    a = pick(floors,id=i)
    clear = total(a,'clear')
    loss = total(a,'attempts')-clear
    figures.append(f'<div title="第 {i} 層，過關 {clear} 局，失敗 {loss} 局"><div class="col"><span style="height:{loss/100}%"></span><b style="height:{clear/100}%"></b></div>{i}</div>')
cross=[]
for mode,label in [('standard','照評分換牌'),('quick','只換入 1T 新牌'),('skip','跳過所有卡包')]:
    a,b=[pick(commands,model=layout+'-'+mode) for layout in ['222','330']]
    cross.append([label]+[f"{rate(x)}　{total(x,'win')}/200" for x in (a,b)]+[pct(total(a,'skips'),total(a,'packs'))])
css = """
*{box-sizing:border-box}body{background:#f6f3eb;color:#232737;font:16px/1.8 system-ui,"Microsoft JhengHei",sans-serif;margin:0;font-variant-numeric:tabular-nums}
header{background:#1c2133;color:#fff9e6;padding:42px 0 32px}main,header>div,nav>div{max-width:960px;margin:auto;padding:0 22px}
small,summary,nav a{color:#36655e;font-weight:680}small{letter-spacing:.1em}header small,header b{color:#f1cf8c}
h1,h2{font-family:"Noto Serif TC",serif;line-height:1.35}h1{font-size:clamp(27px,4.8vw,43px);margin:.35em 0}
h2{font-size:26px;margin:0 0 20px}h3{margin:26px 0 6px}p{margin:.7em 0}nav{background:#fffdf7;border-bottom:1px solid #dfdacd}
nav>div{display:flex;gap:22px;overflow:auto}nav a{white-space:nowrap;text-decoration:none;padding:11px 0}
section{border-bottom:1px solid #d8d1bf;padding:34px 0}aside{padding:14px 20px;background:#e4ede6;border-left:3px solid #3c776c;margin:16px 0}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:25px}.stats b{display:block;font:600 28px/1.5 Georgia}.stats div{font-size:14px}
.table{overflow:auto;margin:14px 0 18px}table{border-collapse:collapse;width:100%;font-size:14px}
th,td{padding:8px 11px;white-space:nowrap;text-align:right;border-bottom:1px solid #e3ded0}th{background:#30374b;color:white}
td:first-child,th:first-child{text-align:left}td:first-child{font-weight:640}tbody tr:nth-child(odd){background:#fffdf9}
summary{cursor:pointer;margin:15px 0}.gauge{width:85px;display:inline-block;text-align:left;background:#deded4}.gauge,i{height:9px;border-radius:2px}i{display:block;background:#377567}
.chart{display:grid;grid-template-columns:repeat(15,1fr);gap:5px;text-align:center;font-size:13px;margin:22px auto 0}.col{height:143px;display:flex;flex-direction:column;justify-content:flex-end;background:#ede8dd}.col span{background:#ce7054}.col b{background:#367368}
label{display:block;margin:10px 0}input{width:min(43%,280px);accent-color:#397564;vertical-align:middle}output{font-weight:bold;color:#24584b}
.note,footer{font-size:14px;color:#575966}footer{padding:30px 0 60px}
@media(max-width:600px){.stats{grid-template-columns:1fr 1fr}main,header>div,nav>div{padding:0 14px}.chart{gap:3px}h2{font-size:22px}}
@media print{header,body{background:white;color:#222}header b,header small{color:#244d46}nav{display:none}table{font-size:11px}th,td{padding:5px}tr,aside,.chart{break-inside:avoid}*{print-color-adjust:exact}}
"""
doc = f"""<!DOCTYPE html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>魔女考驗｜Tactic V1 · 取消過房回血驗證報告</title><style>{css}</style><body>
<header><div><small>WITCH QUEST　／　TACTIC　V1</small><h1>取消過房回血後，能走到哪一層？</h1>
<p>15 層宅邸 · 1～4 人 · 24,800 局模擬與操作重播 · 200 萬輪抽牌測試</p>
<div class="stats"><div><b>{rate(main)}</b>基準通關率</div><div><b>{pct(arrivals,len(main))}</b>抵達守燈夫人</div><div><b>{cleared:g} 層</b>過關層數中位數</div><div><b>{total(main,'packs'):,}</b>基準發包數</div></div></div></header>
<nav><div><a href="#build">構築</a><a href="#coins">硬幣</a><a href="#floor">樓層</a><a href="#draw">抽牌</a><a href="#time">時間</a><a href="#next">下一場試玩</a><a href="#method">方法</a></div></nav>
<main><section><small>本次變更　／　過房血量</small><h2>血量延續到下一房，倒下者以 1 HP 復起</h2>
<p>一般房結束時，存活隊員保留剩餘血量。領取或跳過卡包都不再補 8 HP。戰鬥中的治療卷軸與硬幣仍有效。全隊倒下仍會結束遊戲。已經結算的回血不會回溯扣除。</p>
{table('過房規則 1人 2人 3人 4人 整體 抵達王房',[
['原版回復 8 HP','26.00%','34.52%','43.00%','33.84%','34.34%','58.06%'],
['本次不回血',*[rate(pick(main,n=n)) for n in range(1,5)],rate(main),pct(arrivals,len(main))]])}
<p>前五個百分比欄是各人數與全體的通關率。「—」表示沒有可用樣本。兩版各 10,000 局，種子、人數、職業與換裝策略相同。原版資料取自 Git 提交 657458d。AI 保留原本的選牌與選房策略，未針對新規則優先尋找治療來源，結果無法代表真人勝率。</p></section>
<section id="build"><small>01　／　房間獎勵</small><h2>不自動回血時，換牌策略還有多少差異？</h2>
<p>第一至十四層擊倒房主，全員各拿該房一枚硬幣及一包職業牌。三選一或跳過，領到的牌先進收藏。玩家下次戰前可換回原牌。小怪死亡不觸發掉落。第十五層直接結局。</p>
<aside>現在換掉一張基礎護盾術，會少一次不占時間的防禦機會。試著比較保留基礎牌、加入 1T 攻擊，以及換入長詠唱法術的結果。</aside>
<h3>用試玩版的操作指令再跑一遍</h3>
<p>每格 200 局，固定相同 50 個種子，各跑 1～4 人。AI 按照試玩版的準備、換裝、選牌及「AI 試排」指令遊玩，種子與前面選策略的測試分開。兩種配置都最多六枚。</p>
{table('換牌策略 均分２／２／２ 集中３／３／０ 均分跳包率',cross)}
<p>「只換入 1T」限制的是新加入的牌，AI 仍可換掉起始的 0T 高速閃避與護盾術。「跳過所有卡包」會保留所有六張 0T 起始牌。</p>
<p class="note">只換入 1T 仍會保留部分初始牌。全部跳過與收進收藏後完全不裝備的戰鬥結果相同。效果受到 AI 評分、施法順序與裝備策略影響，無法直接推論所有慢牌都弱。</p>
<h3>獨立種子複驗　每組 400 局</h3>
{variant(follow,[('standard','照評分換牌'),('keepBolt','保留魔力放出'),('keepShield','保留護盾術'),('keepDash','保留高速閃避'),('max4','最多換四個牌位'),('only1T','只換入 1T'),('coins','跳過全部卡包')])}
<p>以下對照表的「逆轉勝／負」依同種子、同人數逐局配對。正數是該策略讓原本失敗的隊伍通關，負數是原本通關卻失敗。每張表第一列是比較基準。</p>
<details><summary>展開最初的成長與稀有度對照</summary>
{variant(pairs,[('A','牌＋硬幣'),('none','兩者都不裝'),('cards','只換牌'),('coins','只裝硬幣'),('rich','提高卡包稀有率')])}
<p>普通、少見、稀有的每格起始權重分別為 70%、25%、5%。提高稀有率組改為 60%、30%、10%。同包不重複，稀有池用完時回退少見。職業池混合共用與專屬法術。</p></details></section>
<section id="coins"><small>02　／　施法槽</small><h2>把硬幣疊在同一槽，能走得更遠嗎？</h2>
<p>每人 3 Cost，互換兩張牌花 1，硬幣留在原槽。只要花一次互換就能把強牌送進疊滿增益的槽。基準允許每槽三枚，AI 採均分。下表數字代表各槽的分配上限。</p>
{variant(pairs,[('222','2／2／2　均分'),('330','3／3／0'),('411','4／1／1'),('600','6／0／0'),('111','1／1／1　共三枚'),('333','3／3／3　共九枚')])}
<details><summary>展開第二批種子的硬幣結果</summary>
{variant(follow,[('standard','2／2／2'),('330','3／3／0'),('600','6／0／0')])}</details>
<aside>當通關隊伍很少時，建議同時看過關層數中位數。樣本中零通關不代表不可能通關。</aside>
<p class="note">AI 按固定優先級裝備，優先填較空的可用槽，布局也影響前幾層。單槽 4 與 6、總量 3 與 9 是壓力測試，無法直接當作預設玩法。試玩版仍預設每槽 3 枚。</p></section>

<section id="floor"><small>03　／　難度與節奏</small><h2>各層剩餘隊伍與入場血量</h2>
<aside>第 5 至 7 層共淘汰 {total(pick(floors,id=5),'attempts')-total(pick(floors,id=7),'clear'):,} 隊。第 7 層過關後只剩 {total(pick(floors,id=7),'clear'):,} 隊。建議實際試玩觀察這幾層的血量與取得治療手段的時機。</aside>
<p>基準採 3 Time／3 Cost、每輪重洗、硬幣均分。下圖每欄以起始 10,000 局為分母，<b style="color:#32746a">綠色</b>是通過這層的隊伍，<b style="color:#b44c38">紅色</b>是本層失敗的隊伍，灰色代表先前已淘汰。</p>
<div class="chart">{''.join(figures)}</div>
{table('隊伍 出發 進王房 通關 全程通關率 王房勝率 通關輪數中位',groups)}
<p>第 15 層共 {arrivals:,} 隊抵達，{len(winners):,} 隊過關。過關層數與抵達層數相差一層，打倒守燈夫人才算完成第 15 層。</p>
{floor_table}
<p class="note">表中失敗率分母是實際抵達該層的隊伍。輪數只計該層過關局。血量和已換牌位按抵達時的玩家人次加權，牌位只計曾換過幾個位置。不同樓層的倖存隊伍組成不同。</p>
<details><summary>查看 30 間房與守燈夫人的數據</summary>{room_table}<p>各房出現的樓層和隊伍血量有別，這張表適合挑出要人工回看的房間，不能直接按失敗率排行難度。</p></details></section>
<section id="draw"><small>04　／　起手與重抽</small><h2>拿掉全重抽後，單張稀有牌仍有一半機會上手</h2>
<p>12 張中有魔力放出 4、護盾術 4、高速閃避 2、兩張不同的職業牌各 1。每輪起手 3 張，抽到想要的牌就保留，直到成功或耗盡 Cost。每欄獨立追一種目標，表內機率不能相乘。</p>
{table('洗牌／Cost 指定單張 指定兩張 魔力放出 護盾術 高速閃避 連三輪缺指定單張',draws)}
<p>基準找單張最多看 6 張，理論機率為 6/12。指定兩張同時到手的理論機率是 6×5÷(12×11)，約 22.73%。全重抽組在沒看到任何目標時可一次換三張，極端狀況能看遍整副牌。遊戲介面已移除全重抽。</p>
<p>耗盡才洗降低了連續找不到同一張的機會。這次的 0% 只發生在全力尋找單張的測法，戰鬥若要留 Cost 換位，情況會不同。每組每個目標用 10,000 段十輪測試，連三輪統計使用 80,000 個重疊視窗，無硬幣、無跨輪詠唱。</p>
<details><summary>把不同洗牌規則放回實戰</summary>{variant(pairs,[('A','A 每輪重洗'),('B','B 耗盡才洗'),('C','C 可全部重抽'),('D','D 耗盡才洗 2 Cost'),('Cost2','每輪重洗 2 Cost')])}
<p>實戰 AI 只在三張評分都偏低時用全重抽。基準每次可編排行動平均消耗 {total(main,'cost')/total(main,'turns'):.2f} Cost，其中互換 {total(main,'swaps')/total(main,'turns'):.2f} 次。這不足以判定真人是否需要 3 Cost。</p></details></section>
<section id="time"><small>05　／　共同行動</small><h2>把「準備完成」和資源刷新分開</h2>
<p>每輪先重抽、互換，接著編排行動。所有存活隊員準備後，合併成同一條時間線。開場 T0 先依指令順序執行 0T 法術。之後每一刻依序處理一般移動、防禦與輔助、干涉、攻擊、追加的 0T 法術、敵人出手。同類指令按送達順序處理。敵人有自己的攻擊間隔。跨輪的法術繼續占用下一輪時間，期間該實體牌不會被抽到。</p>
<p>只有進入下一輪才刷新手牌和 Cost。若怪在 T2 攻擊，玩家可以在 T1 先移動，T2 發射魔力放出，也可在 T0 先閃避或架盾，接著詠唱 3T 火球。若等到火球完成再補盾，就擋不住先前 T2 的攻擊。</p>
{variant(pairs,[('A','3 Time，不回血'),('T2','2 Time'),('T4','4 Time'),('heal8','回復 8 HP'),('heal40pct','回復缺血的 40%')])}
<p>改 Time 會一起改變敵人出手次數、輪末領域效果、刷新頻率與跨輪施法。先保留 3T，觀察玩家在實戰中能否安排兩到三個有意義的動作。</p>
<details><summary>其他 AI 分工，以及初次高難度版本</summary>{variant(pairs,[('A','均衡'),('rush','全員快攻'),('safe','全員保守'),('mixed','快攻／詠唱／支援／保守'),('mentor','均衡帶新手'),('novice','全員新手策略'),('pilot','初始高傷版本')])}
<p>人數不足四人時從左取到滿員。新手策略較少換牌與避險，這些都是固定腳本。初始版同時改變傷害、回血、瞄準和首領參數，用於記錄調整起點。</p></details>
<h3>一場大概多久？</h3>
<p>下方用過關層數中位數（{cleared:g} 層）和總輪數中位數（{middle(main,'rounds'):g} 輪）粗估一般對局時間，包含失敗局。未計開局設定，沒有真人計時資料。</p>
<label>每輪全隊用時　<input id="round" type="range" min="10" max="120" step="5" value="45"> <output id="r"></output></label>
<label>每次層間用時　<input id="prep" type="range" min="0" max="150" step="5" value="45"> <output id="p"></output></label>
<aside>估計整局約 <output id="duration" data-rounds="{middle(main,'rounds')}" data-breaks="{min(14,cleared)}"></output> 分鐘。若多人同時操作，請填最慢一人確認前的全隊用時，包含結算動畫。</aside>
<script>
const el=id=>document.getElementById(id)
function calc(){{
 const a=+el('round').value,b=+el('prep').value
 el('r').value=a+' 秒';el('p').value=b+' 秒';el('duration').value=((a*{middle(main,'rounds')}+{min(14,cleared)}*b)/60).toFixed(1)
}}
document.addEventListener('input',calc);calc()
</script></section>
<section id="next"><small>06　／　下一場試玩</small><h2>用同一扇門，試兩種構築</h2>
<ol><li>先記下第 5 層入場時的 HP、已經取得的治療牌與回血硬幣，試到第 7 層結束。隊友倒下時注意下一間是否有機會保住只有 1 HP 的隊員。</li><li>單人魔女以種子 15 選最左邊的門。用高速閃避往上一格到 D6，對自己放護盾術，再對 E2 房主施放火球術。T0 可以看見移動與 3 點盾，T2 擋住攻擊，T3 造成 12 傷。把盾移到火球之後再預演，看看血量差異。</li><li>用雙人、種子 31、3T、3 Cost、每輪重洗，先設每槽上限 2 枚。記下每層選門位置與領到的牌。打一局後，換成每槽 3 枚，沿用選門順序與牌庫，試 3／3／0。留意是否每輪都把最強攻擊移到同一格。</li>
<li>再固定同一種硬幣配置。第一次只換入 1T 牌，第二次試著讓一位玩家專門掩護另一人的慢速詠唱。記下因詠唱挨打的次數、救到隊友的次數與每輪決策秒數。</li>
<li>前三間先問隊友「你覺得哪個提示最危險，為什麼？」過關再問一次。若三間都能原地輸出，優先調整敵人的走位壓力，保留玩家透過提示學規則的機會。</li></ol></section>
<section id="method"><small>07　／　驗證範圍</small><h2>怎麼讀這批結果</h2>
<p>10,000 局基準使用 11001～13500，每個種子各跑四種人數，首位職業輪換。另有 25 組各 400 局的配對實驗、9 組各 400 局的獨立種子複驗，以及 6 組各 200 局的操作重播，種子分別從 31001、41001、51001 起算。相同種子跨隊伍與策略重用，樣本有關聯。兩批 400 局的基準分別為 {rate(pick(pairs,model='A'))}、{rate(pick(follow,model='standard'))}，只在同一批內比較差異。</p>
<p>AI 每層選洗牌後的第一道門，不會讀提示、討論分工或預知卡包。預設腳本照威力、耗時及用途替換低分牌，至少保留一張位移與兩張盾。快速模擬共用遊戲結算器，隊員依輪初快照計畫，僅預留部分落點。操作重播逐席呼叫正式指令與預演，會避開隊友已預定的位置。這兩套數據分開呈現。</p>
<p>每房 32 輪上限只用來防模擬卡死。基準超時 {total(main,'timeout')} 局，其他實驗超時 {sum(total(x,'timeout') for x in [pairs,follow,commands])} 局，列為失敗。遊戲本身沒有房間限時。敵人目前定點攻擊，部分房間共用規則，尚未驗證真人配合、外網延遲與長期選房偏好。</p>
<p>可用壓縮檔中的 tactic/results 逐局複核，README.md 提供重跑指令。數值屬於 Tactic V1 實驗，與 Gun 和 Anomaly 分開。</p></section>
<footer>魔女考驗　·　Witch Quest　／　Tactic V1　·　繁體中文驗證報告</footer></main></body></html>"""
(root.parent/'output'/'WitchQuest_Tactic_V1_Report.html').write_text(doc,encoding='utf8')
