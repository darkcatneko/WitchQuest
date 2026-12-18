const {read,source}=require('./load.cjs')
function build(lan=false){
 return `<!DOCTYPE html><html lang="zh-Hant"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>魔女考驗 · Tactic V1</title><style>${read('style.css')}</style>
<body><div id="ill"></div><div id="app"></div><dialog id="dialog"></dialog><div id="toast" role="status"></div>
<script>"use strict";const LAN=${lan};
${read('art.js')}
${source}
${read('bot.js')}
${read('ui.js')}
</script></body></html>`
}
if(require.main===module)require('node:fs').writeFileSync(require('node:path').join(__dirname,'../output/WitchQuest_Tactic_V1.html'),build())
module.exports=build
