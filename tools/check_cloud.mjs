import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../cloud/worker.mjs';

const sqlite=new DatabaseSync(':memory:');sqlite.exec(fs.readFileSync(new URL('../cloud/migrations/0001_diagrams.sql',import.meta.url),'utf8'));
const env={ALLOWED_ORIGIN:'https://example.com',DB:{
 prepare(sql){let args=[];return {
  bind(...values){args=values;return this},
  async first(){return sqlite.prepare(sql).get(...args)||null},
  async run(){const result=sqlite.prepare(sql).run(...args);return {meta:{changes:Number(result.changes)}}},
 }},
}};
const id=crypto.randomUUID(),token=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
const xml='<mxfile><diagram name="Sayfa"><mxGraphModel><root><mxCell id="0"/></root></mxGraphModel></diagram></mxfile>';
const call=(method,route,body,key=token,origin=env.ALLOWED_ORIGIN)=>worker.fetch(new Request('https://worker.test'+route,{method,headers:{Origin:origin,...(key?{Authorization:'Bearer '+key}:{}),...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);
assert.equal((await call('OPTIONS','/diagrams')).status,204);
assert.equal((await call('GET','/health',null,token,'https://other.test')).status,403);
assert.equal((await call('GET','/diagrams/'+id,null,null)).status,401);
const created=await call('POST','/diagrams',{id,token,name:'Arkadaşımın şeması.drawio',xml});assert.equal(created.status,201);const first=await created.json();assert.equal(first.version,1);
assert.notEqual(sqlite.prepare('SELECT token_hash FROM diagrams').get().token_hash,token);
assert.equal((await call('GET','/diagrams/'+id,null,'a'.repeat(43))).status,404);
assert.deepEqual(await(await call('GET','/diagrams/'+id)).json(),first);
const modified=xml.replace('Sayfa','Düzenlenen sayfa');
const updated=await call('PUT','/diagrams/'+id,{name:'Güncel.drawio',xml:modified,version:1});assert.equal(updated.status,200);assert.equal((await updated.json()).version,2);
assert.equal((await call('PUT','/diagrams/'+id,{name:'Eski sekme.drawio',xml,version:1})).status,409);
assert.equal((await call('PUT','/diagrams/'+id,{name:'Güncel.drawio',xml:modified,version:1})).status,200,'A retry after a lost response is idempotent.');
assert.equal((await call('POST','/diagrams',{id,token,name:'Original.drawio',xml})).status,200,'Creation can be retried without overwriting saved content.');
assert.equal((await call('PUT','/diagrams/'+id,{name:'Oversized.drawio',xml:'<mxfile>'+ 'x'.repeat(1500001)+'</mxfile>',version:2})).status,400);
assert.equal((await call('PUT','/diagrams/'+id,{name:'Bad.drawio',xml:'<!DOCTYPE mxfile><mxfile/>',version:2})).status,400);
assert.equal((await call('GET','/diagrams/'+crypto.randomUUID())).status,404);
assert.equal((await call('GET','/diagrams')).status,405,'Documents cannot be listed.');
for(let i=0;i<19;i++)assert.equal((await call('POST','/diagrams',{id:crypto.randomUUID(),token,name:'test.drawio',xml})).status,201);
assert.equal((await call('POST','/diagrams',{id:crypto.randomUUID(),token,name:'limit.drawio',xml})).status,429);
assert.equal((await call('PUT','/diagrams/'+id,{name:'Güncel.drawio',xml,version:2})).status,200,'Creation limits never prevent updating existing documents.');
sqlite.close();console.log('PASS: D1 schema and SQL, private access keys, CORS, persistent updates, version conflicts, idempotent retries, document size and free deployment creation limits.');
