const mode="giants"
const manifest={"name":"Frontroom Giants","author":"Frontroom Recordings","version":"2.2.0","description":"Controls giants.html in OBS. Save to apply to the next emote.","icon":{"type":"font-awesome","name":"fa-expand","color":"#66e6ba"}}
const parametersSchema=[
  {
    "name": "size",
    "title": "Size (px)",
    "default": 560,
    "type": "number",
    "min": 100,
    "max": 1400,
    "description": "Range 100 to 1400"
  },
  {
    "name": "seconds",
    "title": "Display time (seconds)",
    "default": 60,
    "type": "number",
    "min": 1,
    "max": 300,
    "description": "Range 1 to 300"
  },
  {
    "name": "x",
    "title": "Horizontal centre (%)",
    "default": 50,
    "type": "number",
    "min": 0,
    "max": 100,
    "description": "Range 0 to 100"
  },
  {
    "name": "y",
    "title": "Vertical centre (%)",
    "default": 50,
    "type": "number",
    "min": 0,
    "max": 100,
    "description": "Range 0 to 100"
  },
  {
    "name": "glow",
    "title": "Glow (px)",
    "default": 12,
    "type": "number",
    "min": 0,
    "max": 80,
    "description": "Range 0 to 80"
  },
  {
    "name": "upscale",
    "title": "Enlarge small emotes",
    "default": true,
    "type": "boolean",
    "useSwitch": true
  },
  {
    "name": "cooldownMs",
    "title": "Cooldown (ms)",
    "default": 0,
    "type": "number",
    "min": 0,
    "max": 600000,
    "description": "Range 0 to 600000"
  },
  {
    "name": "preview",
    "title": "Preview on save",
    "type": "boolean",
    "default": false,
    "useSwitch": true,
    "description": "Show a sample on this overlay whenever you save. Visible in OBS if active."
  }
]
const emoji = /\p{Regional_Indicator}{2}|[0-9#*]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})*(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})*)*/gu
function extract(message) {
  const result = []
  for (const part of message.parts?.length ? message.parts : [{type:'text',text:message.rawText}]) {
    if (['emote','third-party-emote','cheermote'].includes(part.type)) {
      const url = part.animatedUrl || part.url || (part.type==='emote' && part.id &&
        'https://static-cdn.jtvnw.net/emoticons/v2/'+encodeURIComponent(part.id)+'/default/dark/3.0')
      if (url) result.push({url, fallback:part.url})
    } else if (part.type==='text') {
      for (const symbol of String(part.text || '').match(emoji)||[]) result.push({symbol})
    }
  }
  return result.slice(-100)
}
const lib=require('@crowbartools/firebot-types'), api=lib.default||lib
const {randomUUID}=require('crypto')
const originalHTML="<!doctype html><meta charset=\"utf-8\"><title>Frontroom · giants</title>\n<style>\nhtml,body{margin:0;width:100%;height:100%;overflow:hidden;background:transparent}\nb{display:flex;position:absolute;justify-content:center;align-items:center;font:normal 1em/1 \"Segoe UI Emoji\",sans-serif}\nimg{max-width:100%;max-height:100%;object-fit:contain}\n</style>\n<body data-mode=\"giants\"><script src=\"settings.js\"></script><script src=\"overlay.js\"></script>\n"
const standalone="<!doctype html><meta charset=\"utf-8\"><title>Frontroom · giants</title>\n<style>\nhtml,body{margin:0;width:100%;height:100%;overflow:hidden;background:transparent}\nb{display:flex;position:absolute;justify-content:center;align-items:center;font:normal 1em/1 \"Segoe UI Emoji\",sans-serif}\nimg{max-width:100%;max-height:100%;object-fit:contain}\n</style>\n<body data-mode=\"giants\"><script>window.settings = {\n  giants: {seconds:60, size:560, x:50, y:50, glow:12, cooldownMs:0, upscale:true},\n  rain: {size:128, speed:48, gravity:32, density:1, seconds:15, limit:100, cooldownMs:100, spreadMs:350}\n}\n\n'use strict'\nconst mode = document.body.dataset.mode, giant = mode==='giants'\nconst cfg = settings[mode]\nconst bound = (v,min,max) => Math.max(min,Math.min(max,Number(v)||0))\nlet size,lifetime,limit\nfunction configure(values){\n  Object.assign(cfg,values)\n  size = bound(cfg.size,giant?100:8,giant?1400:512)\n  lifetime = bound(cfg.seconds,1,300)*1000\n  limit = giant?1:bound(cfg.limit,1,200)\n}\nconfigure({})\nconst cache = new Map()\nlet next = 0, hide, retry = 500\nfunction safe(raw) {\n  try {\n    const u = new URL(raw.startsWith('//')?'https:'+raw:raw)\n    if (u.protocol==='https:' && /(^|\\.)(jtvnw\\.net|twitchcdn\\.net|7tv\\.app|betterttv\\.net|frankerfacez\\.com|ffzap\\.com)$/i.test(u.hostname)) return u.href\n  } catch {}\n}\nfunction asset(item) {\n  if (item.symbol) return document.createTextNode(item.symbol)\n  const url = safe(item.url), fallback = safe(item.fallback)\n  if (!url && !fallback) return\n  const key = url || fallback\n  let image = cache.get(key)\n  if (!image) {\n    image = new Image()\n    image.referrerPolicy='no-referrer'\n    image.src=key\n    if (cache.size>=64) cache.delete(cache.keys().next().value)\n    cache.set(key,image)\n  }\n  const copy=image.cloneNode()\n  copy.onerror=()=>{\n    copy.onerror=null\n    cache.delete(key)\n    if (fallback && fallback!==key) copy.src=fallback\n    else copy.parentNode?.remove()\n  }\n  if (!giant || cfg.upscale) copy.style.cssText='width:100%;height:100%'\n  return copy\n}\nfunction spawn(item) {\n  const content=asset(item)\n  if (!content) return\n  const el=document.createElement('b')\n  el.append(content)\n  el.style.width=el.style.height=size+'px'\n  el.style.fontSize=Math.round(size*.92)+'px'\n  if (giant) {\n    el.style.left=bound(cfg.x,0,100)+'%'\n    el.style.top=bound(cfg.y,0,100)+'%'\n    el.style.transform='translate(-50%,-50%)'\n    el.style.filter='drop-shadow(0 0 '+bound(cfg.glow,0,80)+'px rgba(255,255,255,.4))'\n    document.querySelector('b')?.remove()\n    document.body.append(el)\n    clearTimeout(hide)\n    hide=setTimeout(()=>el.remove(),lifetime)\n    return\n  }\n  el.style.left=Math.random()*Math.max(0,innerWidth-size)+'px'\n  el.style.top=-size+'px'\n  const v=bound(cfg.speed,1,5000), g=bound(cfg.gravity,0,5000), distance=innerHeight+size\n  const duration=Math.min(lifetime/1000,2*distance/(v+Math.sqrt(v*v+2*g*distance)))\n  const frames=Array.from({length:13},(_,i)=>{\n    const t=duration*i/12\n    return {transform:'translateY('+(v*t+g*t*t/2)+'px)',opacity:i===12?0:1}\n  })\n  document.body.append(el)\n  const animation=el.animate(frames,{duration:duration*1000,delay:Math.random()*bound(cfg.spreadMs,0,5000)})\n  animation.onfinish=animation.oncancel=()=>el.remove()\n}\nfunction receive(packet) {\n  if (packet.name!=='custom-event:frontroom-'+mode||!Array.isArray(packet.data?.items)) return\n  if (packet.data.config) configure(packet.data.config)\n  const items=packet.data.items.slice(-100)\n  if (!items.length || performance.now()<next) return\n  next=performance.now()+bound(cfg.cooldownMs,0,600000)\n  if (giant) return spawn(items.at(-1))\n  let room=Math.floor(limit)-document.getElementsByTagName('b').length\n  for(let i=0;i<Math.floor(bound(cfg.density,0,20));i++) {\n    for(const item of items) {\n      if(room--<=0) return\n      spawn(item)\n    }\n  }\n}\nfunction connect() {\n  const ws=new WebSocket('ws://127.0.0.1:7472')\n  ws.onopen=()=>ws.send(JSON.stringify({type:'invoke',id:1,name:'subscribe-events'}))\n  ws.onmessage=e=>{\n    try {\n      const packet=JSON.parse(e.data)\n      if(packet.type==='response' && packet.name==='success') {\n        retry=500\n        document.body.dataset.connected='yes'\n      }\n      receive(packet)\n    } catch(err) {console.warn(err)}\n  }\n  ws.onclose=()=>{\n    document.body.dataset.connected='no'\n    setTimeout(connect,retry)\n    retry=Math.min(30000,retry*2)\n  }\n}\nfunction testEmotes() {\n  receive({name:'custom-event:frontroom-'+mode,data:{items:Array.from('🔥🎧💚⚡🚀🎶🔥🎧💚⚡🚀🎶',symbol=>({symbol}))}})\n}\nif(new URLSearchParams(location.search).has('test')) {\n  testEmotes()\n  window.addEventListener('keydown',e=>{if(e.code==='Space') testEmotes()})\n} else connect()\n</script>\n"
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const base=path.join(require('os').homedir(),'Documents','Frontroom-Emotes-20270101')
const entry=path.join(base,mode+'.html'),url=pathToFileURL(entry).href
const signature='<!-- Frontroom '+mode+' generated v2.1 -->'
parametersSchema.unshift(
 {name:'obsUrl',title:'OBS browser URL - select and copy',type:'string',default:url,description:'Fixed link. Turn Local file off in OBS. Editing this display field does not move the overlay.'},
 {name:'copyUrl',title:'Copy OBS URL on save',type:'boolean',useSwitch:true,default:false,description:'Copies the fixed link each time you save while enabled.'},
 {name:'workFolder',title:'Overlay working folder',type:'filepath',fileOptions:{directoryOnly:true},default:base,description:'Save to create the overlay here. Refresh OBS once after changing folders. Clear to restore the default.'}
)
function managed(file,content,original){
  let old
  try{old=fs.readFileSync(file,'utf8')}catch(e){if(e.code!=='ENOENT')throw e}
  if(old===content)return
  if(old!==undefined && old!==original && !old.startsWith(signature))throw Error('Existing file protected: '+file)
  const tmp=file+'.'+randomUUID()+'.tmp'
  fs.writeFileSync(tmp,content,{flag:'wx'})
  fs.renameSync(tmp,file)
}
function publish(params,save){
  try{
    const folder=String(params.workFolder||base).trim()||base
    if(!/^[a-z]:[\\/]/i.test(folder))throw Error('Choose a local drive folder')
    const dest=path.resolve(folder,mode+'.html')
    const direct=dest.toLowerCase()===entry.toLowerCase()
    fs.mkdirSync(base,{recursive:true})
    if(!direct){
      fs.mkdirSync(path.dirname(dest),{recursive:true})
      managed(dest,signature+'\n'+standalone)
    }
    const target=JSON.stringify(pathToFileURL(dest).href)
    const redirect='<!doctype html><meta charset=utf-8><script>location.replace('+target+'+location.search+location.hash)</script>'
    if(!direct || !fs.existsSync(entry) || fs.readFileSync(entry,'utf8')!==originalHTML)
      managed(entry,signature+'\n'+(direct?standalone:redirect),originalHTML)
    if(save&&params.copyUrl===true&&!(params.lan&&params.copyLan))api.frontendCommunicator.send('copy-to-clipboard',{text:url,toastMessage:manifest.name+' URL copied'})
    api.logger.info(manifest.name+' overlay ready at '+dest)
  }catch(e){
    api.logger.warn(manifest.name+' folder error: '+e.message)
    api.frontendCommunicator?.send('error',manifest.name+': '+e.message+'. Choose another folder and save again.')
  }
}

const http=require('http'),os=require('os')
const defaultPort=mode==='giants'?7480:7481
const address=()=>Object.entries(os.networkInterfaces()).filter(([n])=>/^(Ethernet|Wi-Fi)( |$)/i.test(n)).flatMap(([,v])=>v).find(x=>x.family==='IPv4'&&/^(192[.]168[.]|10[.]|172[.](1[6-9]|2[0-9]|3[01])[.])/.test(x.address))
const link=port=>'http://'+(address()?.address||os.hostname())+':'+port+'/'+mode
parametersSchema.unshift(
 {name:'lan',type:'boolean',useSwitch:true,title:'Enable LAN overlay',default:false,description:'Read-only emote feed for the local Ethernet subnet.'},
 {name:'lanPort',type:'number',title:'LAN port',min:1024,max:65535,default:defaultPort,description:'Default link '+link(defaultPort)+' . Use a different port for each plugin.'},
 {name:'copyLan',type:'boolean',useSwitch:true,title:'Copy LAN URL on save',default:false,description:'Copies the active Resolume URL including your chosen port. Takes priority over the local copy switch.'}
)
const remoteHTML=standalone.replace(/function connect\(\) \{[\s\S]*?function testEmotes\(\)/,()=>[
 'function connect(){',
 ' const feed=new EventSource("/'+mode+'/events")',
 ' feed.onopen=()=>document.body.dataset.connected="yes"',
 ' feed.onerror=()=>document.body.dataset.connected="no"',
 ' feed.onmessage=e=>receive(JSON.parse(e.data))',
 '}','function testEmotes()'].join('\n'))
let listener=null,beat=null
const clients=new Set()
function stopLan(){
 clearInterval(beat)
 for(const res of clients)res.end()
 clients.clear()
 if(listener){listener.close();listener.closeAllConnections?.();listener=null}
}
function broadcast(items){
 if(!clients.size||!items.length)return
 const frame='data: '+JSON.stringify({name:'custom-event:frontroom-'+mode,data:{config,items}})+'\n\n'
 for(const res of clients)if(!res.write(frame))res.destroy()
}
function applyLan(params,save){
 const net=address(),port=Number(params.lanPort??defaultPort)
 if(!params.lan){stopLan();return}
 const fail=msg=>{api.logger.warn('LAN '+msg);api.frontendCommunicator.send('error',manifest.name+' LAN: '+msg)}
 if(!net||!Number.isInteger(port)||port<1024||port>65535||remoteHTML.includes('127.0.0.1:7472')){stopLan();fail('Check Ethernet and port settings');return}
 const ready=()=>{
   api.logger.info('LAN ready '+link(port))
   if(save&&params.copyLan)api.frontendCommunicator.send('copy-to-clipboard',{text:link(port),toastMessage:manifest.name+' LAN URL copied'})
 }
 if(listener?.address()?.port===port){ready();return}
 stopLan()
 const block=new (require('net').BlockList)()
 block.addSubnet(net.address,Number(net.cidr.split('/')[1]))
 const server=listener=http.createServer((req,res)=>{
   const base='/'+mode,pathname=req.url.split('?')[0]
   const reject=code=>{res.writeHead(code);res.end()}
   if(!block.check(req.socket.remoteAddress)||req.method!=='GET')return reject(403)
   if(![net.address,os.hostname().toLowerCase()].some(h=>req.headers.host?.toLowerCase()===h+':'+port))return reject(403)
   if(req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)return reject(403)
   res.setHeader('Cache-Control','no-store')
   res.setHeader('X-Content-Type-Options','nosniff')
   if(pathname===base||pathname===base+'/'){
     res.setHeader('Content-Type','text/html; charset=utf-8')
     res.end(remoteHTML);return
   }
   if(pathname!==base+'/events')return reject(404)
   if(clients.size>=16)return reject(503)
   res.writeHead(200,{'Content-Type':'text/event-stream','Connection':'keep-alive'})
   res.write('retry: 2000\n\n')
   clients.add(res)
   res.on('close',()=>clients.delete(res))
 })
 server.on('error',e=>{if(listener===server){stopLan();fail(e.message)}})
 server.listen(port,net.address,()=>{
   if(listener!==server)return
   beat=setInterval(()=>{for(const r of clients)r.write(': keepalive\n\n')},20000)
   ready()
 })
}

let off,config={}
async function send(items) {
  broadcast(items)
  const effect={id:randomUUID(),type:'firebot:send-custom-websocket-event',active:true,eventName:'frontroom-'+mode,eventData:JSON.stringify({config,items})}
  try {await api.effects.processEffects({trigger:{type:'api',metadata:{username:manifest.name}},effects:{id:randomUUID(),list:[effect],runMode:'all'}})}
  catch(e){api.logger.warn(String(e))}
}
function update(ctx,allowPreview){
  publish(ctx.parameters||{},allowPreview)
  config={}
  for(const field of parametersSchema){
    if(['lan','lanPort','copyLan','preview','workFolder','obsUrl','copyUrl'].includes(field.name))continue
    let val=ctx.parameters?.[field.name]??field.default
    config[field.name]=field.type==='boolean'?(val===true||val==='true'):Math.max(field.min,Math.min(field.max,Math.round(Number(val)||0)))
  }
  applyLan(ctx.parameters||{},allowPreview)
  const preview=allowPreview&&ctx.parameters?.preview===true
  return send(preview?Array.from({length:mode==='giants'?1:10},(_,i)=>({symbol:String.fromCodePoint(i%2?127911:128293)})):[])
}
module.exports={
  manifest,parametersSchema,
  onLoad(ctx={}){
    off=api.events.onTriggered(e=>{
      if(e.source?.id!=='twitch'||e.event?.id!=='chat-message')return
      const items=extract(e.meta?.chatMessage||{rawText:e.meta?.messageText})
      if(items.length)send(mode==='giants'?items.slice(-1):items)
    })
    api.logger.info(manifest.name+' ready with '+parametersSchema.length+' controls')
    return update(ctx,false)
  },
  onParameterUpdate(ctx){return update(ctx,true)},
  onUnload(){stopLan();if(off)off();off=null}
}