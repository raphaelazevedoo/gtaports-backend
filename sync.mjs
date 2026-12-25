import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
export const sources=JSON.parse(fs.readFileSync(new URL('sources.json',import.meta.url)))
const pattern=/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/
const hosts=new Set(['github.com','deckpointer.com','gillian-guide.github.io','docs.fivem.net','docs.sollumz.org','docs.sannybuilder.com'])
export function validate(s){
 const u=new URL(s.url)
 if(u.protocol!=='https:'||u.username||u.password||u.port||!hosts.has(u.hostname)||s.kind!=='Guide'&&!pattern.test(s.url))throw Error('source')
}
export function select(s,old,rows){
 if(!Array.isArray(rows))throw Error('format')
 const keep=(health)=>({health,current:old})
 if(s.review)return keep('review')
 const list=rows.filter(r=>r.draft===false&&typeof r.prerelease==='boolean'&&(!r.prerelease||s.preview)&&Number.isFinite(Date.parse(r.published_at))).sort((a,b)=>Date.parse(b.published_at)-Date.parse(a.published_at))
 if(!list.length)return keep(old||rows.length?'review':'source')
 const r=list[0],tag=r.tag_name
 if(typeof tag!=='string'||!/^[a-zA-Z0-9_+.-]{1,100}$/.test(tag)||['.','..'].includes(tag)||r.html_url!==s.url+'/releases/tag/'+tag||!Array.isArray(r.assets)||r.assets.length>100)return keep('review')
 const date=r.published_at.slice(0,10)
 if(Date.parse(r.published_at)>Date.now()+300000||old&&(date<old.date||old.tag!==tag&&date===old.date&&!old.published))return keep('review')
 if(old?.published&&Date.parse(r.published_at)<Date.parse(old.published))return keep('review')
 const nums=t=>/^v?\d+(\.\d+){0,3}$/i.test(t)?t.replace(/^v/i,'').split('.').map(Number):[]
 if(old&&old.tag!==tag){
  const a=nums(tag),b=nums(old.tag)
  if(a.length&&b.length){for(let i=0;i<4;i++){const n=(a[i]||0)-(b[i]||0);if(n<0)return keep('review');if(n>0)break}}
 }
 const files=r.assets.map(a=>a.name)
 if(r.assets.some(a=>a.state!=='uploaded'||!Number.isSafeInteger(a.size)||a.size<=0||typeof a.name!=='string'||!a.name||a.name.length>220||/[<>/\\\x00-\x1f]/.test(a.name)||!a.browser_download_url?.startsWith(s.url+'/releases/download/'+tag+'/')))return keep('review')
 if(old?.files.length&&!files.length)return keep('review')
 if(s.platform.length===1&&s.platform[0]==='Switch'&&files.length&&!files.some(x=>/\.(zip|nro|7z|rar)$/i.test(x)&&!/(?:switch[ _-]?2|nx2|win64|windows|linux|android)/i.test(x)))return keep('review')
 if(!old&&files.length===0)return keep('source')
 return {health:files.length?'files':'notes',current:{tag,date,files,release:r.html_url,preview:r.prerelease,published:r.published_at}}
}
async function request(url,api){
 const headers={'User-Agent':'GTAPorts-catalog/0.2.0'}
 if(api&&process.env.GITHUB_TOKEN)headers.Authorization='Bearer '+process.env.GITHUB_TOKEN
 for(let i=0;i<2;i++){
  try{
   const res=await fetch(url,{signal:AbortSignal.timeout(15000),redirect:api?'error':'manual',headers})
   if(!api){await res.body?.cancel();if(res.ok)return true}
   else if(res.ok)return await res.json()
   if(res.status<500)break
  }catch{}
  await new Promise(r=>setTimeout(r,1200))
 }
 throw Error('unavailable')
}
export async function sync(previous={},get=request){
 const entries=[],queue=[...sources]
 if(new Set(sources.map(s=>s.id)).size!==sources.length||new Set(sources.map(s=>s.url)).size!==sources.length)throw Error('duplicates')
 await Promise.all(Array.from({length:4},async()=>{
  while(queue.length){
   const s=queue.shift();validate(s)
   const prev=previous.entries?.find(x=>x.url===s.url)
   const old=prev?.current||s.seed||null
   let result
   try{
    if(s.kind==='Guide'){await get(s.url,false);result={health:'guide',current:null}}
    else result=select(s,old,await get('https://api.github.com/repos/'+s.url.slice(19)+'/releases?per_page=20',true))
   }catch{result={health:'retry',current:old}}
   entries.push({id:s.id,url:s.url,...result})
  }
 }))
 const failures=entries.filter(e=>e.health==='retry').length
 if(failures>entries.length/4)throw Error('Too many failures. Keep previous deployment.')
 return {schema:1,checked:new Date().toISOString(),failures,entries:entries.sort((a,b)=>a.id-b.id)}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const prev=fs.existsSync('previous.json')?JSON.parse(fs.readFileSync('previous.json')):{}
 const feed=await sync(prev)
 fs.mkdirSync('public',{recursive:true})
 fs.writeFileSync('public/catalog.json',JSON.stringify(feed))
 fs.writeFileSync('public/index.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>GTAPorts</title><h1>GTAPorts catalog feed</h1><a href="./catalog.json">Release metadata (JSON)</a></html>')
 console.log(feed.checked,feed.entries.length,'entries',feed.failures,'failed')
 for(const e of feed.entries.filter(e=>e.health==='retry'))console.log('Retry source',e.id)
}
