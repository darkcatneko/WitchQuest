const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const source=read('data.js')+'\n'+read('state.js')+'\n'+read('engine.js')
module.exports={read,source,...Function(source+'\n'+read('bot.js')+'\nreturn {roles,cards,coins,doors,defaults,command,setup,fresh,enter,collect,claim,resolve,preview,begin,deal,reroll,swap,allDraw,order,makePlan,valid,spent,forecast,reachable,clearLine,info,bonuses,choices,pack,fitCoins,choosePack,planBot,assist,run,mix,rng,rank,baseDeck,list}')()}
