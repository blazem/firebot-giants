const os=require('os'),home=require('fs').mkdtempSync(require('path').join(os.tmpdir(),'frontroom-test-'))
try{
const fs=require('fs'),assert=require('assert/strict')
for(const mode of ["giants"]){
 const out=[],mod={}
 let listener
 const api={events:{onTriggered(fn){listener=fn;return ()=>listener=null}},effects:{async processEffects(e){out.push(e.effects.list[0])}},logger:console}
 new Function('module','require',fs.readFileSync('Frontroom-'+mode+'.js','utf8'))(mod,k=>k==='os'?{...os,homedir:()=>home}:k==='@crowbartools/firebot-types'?api:require(k))
 const plugin=mod.exports
 plugin.onLoad({})
 assert.equal(JSON.parse(out.pop().eventData).items.length,0)
 plugin.onParameterUpdate({parameters:{size:211,preview:true}})
 const preview=out.pop()
 assert.equal(preview.eventName,'frontroom-'+mode)
 assert.equal(JSON.parse(preview.eventData).config.size,211)
 assert.equal(JSON.parse(preview.eventData).items.length,mode==='rain'?10:1)
 listener({source:{id:'twitch'},event:{id:'chat-message'},meta:{chatMessage:{parts:[{type:'emote',id:'25'},{type:'text',text:String.fromCodePoint(128293)}]}}})
 assert.equal(JSON.parse(out.pop().eventData).items.length,mode==='rain'?2:1)
 plugin.onUnload()
 assert.equal(listener,null)
 console.log(mode,'passed')
}
}finally{require('fs').rmSync(home,{recursive:true,force:true})}
