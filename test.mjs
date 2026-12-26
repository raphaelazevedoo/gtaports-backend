import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sources,validate,select,sync} from './sync.mjs'
const s={url:'https://github.com/a/b',platform:['Switch']},old={date:'2024-11-01',tag:'1.0',files:['file.nro']}
const file={state:'uploaded',size:100,name:'port.nro',browser_download_url:s.url+'/releases/download/2.0/port.nro'}
const row={tag_name:'2.0',html_url:s.url+'/releases/tag/2.0',assets:[file],published_at:'2025-01-01T00:00:00Z',draft:false,prerelease:false}
test('sources',()=>{sources.forEach(validate);assert.throws(()=>validate({...s,url:'https://github.com.example.org/a/b'}))})
test('upgrade',()=>assert.equal(select(s,old,[row]).current.tag,'2.0'))
for(const [name,patch] of Object.entries({empty:{assets:[]},older:{published_at:'2023-01-01'},downgrade:{tag_name:'0.9',html_url:s.url+'/releases/tag/0.9',assets:[{...file,browser_download_url:s.url+'/releases/download/0.9/port.nro'}]},external:{html_url:'https://example.org'},asset:{assets:[{...file,browser_download_url:'https://example.org'}]},draft:{draft:true},preview:{prerelease:true},wrong:{assets:[{...file,name:'Switch2.zip'}]}}))test(name,()=>assert.equal(select(s,old,[{...row,...patch}]).current,old))
test('partial failure',async()=>{const f=await sync({},async(url,api)=>{if(url.includes('Holymagi'))throw Error();return api?[]:true});assert.equal(f.failures,1);assert.equal(f.entries[0].current.tag,sources[0].seed.tag)})
test('outage',async()=>assert.rejects(sync({},async()=>{throw Error()})))
import {projectLegacy} from './sync.mjs'
test('legacy client keeps 99 numeric links after reorder, successor and extra source',()=>{
 const f=projectLegacy({checked:'2026-12-25',entries:[{id:999},...sources].reverse()})
 assert.equal(f.entries.length,99)
 assert.ok(f.entries.every((e,i)=>e.id===i))
 assert.equal(f.entries[58].url,'https://github.com/ahmed605/SparkIV')
})
test('research is never auto-promoted',()=>{
 for(const s of sources.filter(x=>x.policy==='research'))assert.equal(select(s,null,[row]).health,'research')
})
test('separate Project2DFX games and exclude unrelated releases',()=>{
 const m=sources.find(x=>x.id===29)
 const rows=Object.values(m.variants).map(([t,name])=>({...row,tag_name:t,html_url:m.url+'/releases/tag/'+t,assets:[{...file,name,browser_download_url:m.url+'/releases/download/'+t+'/'+name}]}))
 const got=select(m,null,[{...row,tag_name:'mafia'},...rows])
 assert.equal(Object.keys(got.variants).length,4)
 assert.equal(got.variants.VC.tag,'gtavc')
 assert.equal(select(m,null,rows.slice(1)).health,'review')
})
