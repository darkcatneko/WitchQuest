// Original miniature illustrations. Reused with SVG symbols on the grid and in the party list.
const glyph={
 moon:'M18 17A9 9 0 0 1 8 4a9 9 0 1 0 10 13ZM16 2v8m-4-4h8m-1 4v6m-3-3h6',
 map:'M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2ZM8 3v15M16 6v15',
 book:'M12 6Q6 2 2 5v14q6-2 10 1 4-3 10-1V5q-4-3-10 1v14',
 heart:'M12 21 3 12C-2 4 8 0 12 7 16 0 26 4 21 12Z',
 star:'M12 1l2.5 8.5L23 12l-8.5 2.5L12 23l-2.5-8.5L1 12l8.5-2.5ZM4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 shield:'M12 2 3 6l1 8q2 5 8 8 6-3 8-8l1-8ZM12 6v11m-5-7h10',
 burst:'M2 2l8 6 2-6 2 6 8-6-6 9 6 1-6 2 5 8-8-5-2 5-2-6-7 5 5-8-5-1 6-2Z',
 flame:'M10 2c-1 6-6 8-6 13a8 8 0 0 0 16 0c0-4-1-5-2-7l-3 4Q16 6 10 2ZM12 13q-6 8 0 9 6-1 0-9Z',
 arrow:'M3 21 21 3M10 6l11-3-3 11M7 11l-4 4v6h6l4-4',
 swirl:'M14 12a2 2 0 1 1-4 0 4 4 0 0 1 8 0 6 6 0 0 1-12 0 8 8 0 0 1 16 0 10 10 0 0 1-20 0',
 heal:'M9 2h6v7h7v6h-7v7H9v-7H2V9h7Z',
 seal:'M6 2h12v20H6ZM12 5v14m-4-8 4-3 4 3-4 4Z',
 step:'M3 7l6-4 4 7-5 3ZM9 16l5-3 2 4-5 3Zm7-12 4 2-1 5-4-1Z',
 rotate:'M21 4v6h-6M3 20v-6h6M21 10A9 9 0 0 0 4 8m-1 6a9 9 0 0 0 17 2',
 bag:'M8 7 5 2h14l-3 5q13 14-4 15Q-5 21 8 7Zm0 0h8m-4 4v7m-3-4h6',
 bell:'M3 18h18l-2-3v-5a7 7 0 0 0-14 0v5ZM9 20q3 4 6 0M12 1v2',
 eye:'M1 12Q12-4 23 12 12 28 1 12ZM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
 next:'M3 12h17m-6-7 7 7-7 7',
 close:'M5 5l14 14M5 19 19 5',
 door:'M4 21V3h16v18M8 21V7l8-2v17ZM13 13h1'
}
const icon=(k,w=19)=>'<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyph[k]+'"/></svg>'
const art=(k,style='')=>'<svg class="sprite '+style+'" viewBox="0 0 64 64" aria-hidden="true"><use href="#art-'+k+'"/></svg>'
function artwork(){
 const shapes={}
 const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'"/>'
 const path=(d,c,b='none',w=2)=>'<path d="'+d+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'" stroke-linejoin="round"/>'
 const orb=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const wood='#392638',trim='#b27251',gold='#ffdc8c',ink='#181423',red='#9f404a'
 const plank=(x,y,w,h)=>rect(x,y,w,h,wood,2)+rect(x+2,y,w-4,h-3,'#744237')+rect(x,y,w,2,trim)
 const candle=(x,y)=>orb(x,y,19,'url(#goldglow)')+rect(x-4,y+10,9,3,gold)+rect(x-2,y,5,11,'#f4c784')+path('M'+x+' '+y+'q-5-3 1-10q6 10-1 10','#fff7ae')
 const books=(x,y,n)=>Array.from({length:n},(_,i)=>rect(x+i*5,y+(i%3),4,11-i%3,['#9d5051','#b17a4b','#427576','#69547a','#c3955d'][i%5])+rect(x+i*5,y+6,4,1,gold)).join('')
 shapes.shelf=plank(9,8,46,51)+rect(14,11,36,43,ink)+[12,27,42].map(y=>books(15,y,7)+plank(10,y+11,44,4)).join('')+plank(6,5,52,6)+plank(6,54,52,6)
 shapes.table=plank(10,37,7,20)+plank(47,37,7,20)+plank(4,22,56,24)+rect(6,24,52,17,'#995942')+rect(24,23,16,24,red)+rect(26,23,2,22,gold)+candle(37,18)
 shapes.desk=plank(8,26,48,30)+rect(12,35,40,14,ink)+plank(13,36,38,13)+rect(29,39,6,3,gold)+plank(4,17,56,18)+rect(20,18,22,12,'#eac998')+rect(30,18,2,12,trim)+candle(48,12)
 shapes.chair=plank(17,36,6,23)+plank(42,36,6,23)+plank(16,12,32,32)+rect(21,15,22,24,red,4)+plank(12,36,40,12)+rect(14,36,36,7,'#c45e52')+orb(18,10,3,gold)+orb(46,10,3,gold)
 shapes.books=plank(13,44,37,10)+rect(15,45,34,5,'#dfb781')+rect(17,35,36,9,'#437776')+rect(19,36,32,5,'#e4d79b')+rect(10,26,38,9,red)+rect(12,27,34,5,'#dab58b')+candle(22,15)
 shapes.chest=orb(32,28,31,'url(#goldglow)')+path('M7 53V26Q7 14 20 14H44Q57 14 57 26V53Z','#954128',ink,4)+rect(9,20,46,6,'#d47136')+rect(8,32,48,19,'#753328')+rect(9,31,46,3,gold)+rect(13,16,5,37,'#dfa349')+rect(46,16,5,37,'#dfa349')+rect(9,49,46,4,'#d89346')+rect(26,29,12,11,gold,2)+rect(30,32,4,6,wood)
 shapes.box=plank(11,19,42,37)+rect(16,23,31,27,wood)+path('M17 24l30 26m-30 0 30-26','none',trim,5)+plank(9,16,46,6)+plank(9,50,46,6)
 shapes.plant=path('M19 40h26l-4 18H23Z','#a85e49',ink)+plank(15,36,34,7)+[[-58,'#3e795e'],[60,'#428765'],[-32,'#66ae79'],[29,'#78ae6d'],[0,'#396d5d']].map(([k,c])=>'<g transform="rotate('+k+' 32 37)">'+path('M32 40Q15 22 33 5Q45 19 32 40',c,ink,1)+path('M32 39V16','none','#a4c080',1)+'</g>').join('')
 shapes.candle=candle(32,25)
 for(let j=0;j<4;j++){
  const c=['#65e0d2','#ffb96a','#d5a0ff','#8bbfff'][j],robe=['#215c69','#894330','#744393','#375599'][j]
  const hat=[path('M4 28L16 20L23 6L42 1L37 8L46 20L56 27L38 31Z',robe,ink)+path('M17 18L42 16L45 21H15Z',gold)+orb(28,19,3,'#65e0d2'),path('M12 28L11 12L21 18L32 6L43 17L50 11L47 28Z',robe,ink)+rect(15,21,31,4,gold)+orb(30,17,4,c),path('M12 27L4 7L19 12L29 7L41 12L55 6L48 29Z',robe,ink)+path('M28 12l5 6-5 6-5-6Z',gold),path('M9 28Q12 4 29 5Q47 4 51 28Z',robe,ink)+orb(30,15,6,gold)+orb(33,13,5,robe)][j]
  shapes['hero'+j]=rect(18,52,9,9,ink)+rect(34,52,9,9,ink)+path('M11 55L19 34H41L50 55L33 59L24 56Z',robe,ink,3)+path('M13 51L25 42L30 56L35 42L47 51','none',c,3)+orb(30,29,19,ink)+rect(16,23,28,16,'#302139',6)+rect(22,28,4,6,c,1)+rect(34,28,4,6,c,1)+hat+path('M20 40l10 7 10-7','none',gold)+orb(30,46,3,c)+path('M49 56l6-30','none','#f4c681',3)+orb(54,25,11,'url(#goldglow)')+path('M55 16l5 8-6 8-4-8Z',c,ink,1)
 }
 shapes.enemy=path('M8 58L13 38L8 9L25 18L38 16L54 6L49 32L56 57L43 51L37 59L23 52Z','#782e4b',ink,3)+path('M14 13L21 20L13 26ZM50 13L42 21L48 23Z','#fa947c')+rect(16,25,30,15,ink,6)+path('M19 27l9 4-1 4-7-2ZM43 27l-9 4 1 4 7-2Z','#ff745d')+path('M24 43L30 49L38 42','none','#e0a563')
 shapes.boss=shapes.enemy+path('M15 23L9 4L24 13L32 0L40 13L55 4L48 23Z','#eeac51',ink)+orb(32,15,4,red)
 shapes.door=path('M7 60V28A25 25 0 0 1 57 28V60Z','#654337',ink,3)+path('M12 59V29A20 20 0 0 1 52 29V59Z','#382638','#ebb766',3)+path('M17 59V30A15 15 0 0 1 47 30V59Z','#71412e','#a0643a')+rect(31,15,2,44,gold)+rect(17,34,30,3,wood)+rect(17,51,30,3,wood)+orb(32,35,14,'url(#goldglow)')+orb(32,35,4,gold)+rect(4,56,56,5,trim)
 return '<svg width="0" height="0" style="position:absolute"><defs><radialGradient id="goldglow"><stop stop-color="#ffc553" stop-opacity=".84"/><stop offset="1" stop-color="#ffa433" stop-opacity="0"/></radialGradient>'+Object.entries(shapes).map(([k,v])=>'<symbol id="art-'+k+'" viewBox="0 0 64 64">'+v+'</symbol>').join('')+'</defs></svg>'
}
