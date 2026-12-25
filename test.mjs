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
