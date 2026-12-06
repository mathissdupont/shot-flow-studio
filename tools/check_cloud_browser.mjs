// Exercise cloud saves in two independent browser profiles against the actual Worker code.
// CDP serves the local HTML and a SQLite-backed API; no production records are created.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
import worker from '../cloud/worker.mjs';

const site='https://mathissdupont.github.io/shot-flow-studio/';
const api='https://shot-flow-sync.heptapusgroup.workers.dev';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const browserPath=process.env.SHOT_CHROME||['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe','C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(file=>fs.existsSync(file));
assert(browserPath,'Set SHOT_CHROME to Chrome/Chromium.');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'shot-cloud-browser-')),sqlite=new DatabaseSync(':memory:');
sqlite.exec(fs.readFileSync(new URL('../cloud/migrations/0001_diagrams.sql',import.meta.url),'utf8'));
const env={ALLOWED_ORIGIN:new URL(site).origin,DB:{prepare(sql){let args=[];return {bind(...values){args=values;return this},async first(){return sqlite.prepare(sql).get(...args)||null},async run(){return {meta:{changes:Number(sqlite.prepare(sql).run(...args).changes)}}}}}}};
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));let offline=false;const errors=[];
async function launch(name){
 const profile=path.join(temp,name),process=spawn(browserPath,['--headless=new','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','--no-default-browser-check','--window-size=1440,1080','about:blank'],{windowsHide:true,stdio:'ignore'}),active=path.join(profile,'DevToolsActivePort');
 for(let i=0;i<100&&!fs.existsSync(active);i++)await sleep(100);assert(fs.existsSync(active));
 const port=fs.readFileSync(active,'utf8').split('\n')[0],tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json(),socket=new WebSocket(tabs.find(tab=>tab.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject});
 let serial=0;const pending=new Map();
 const rpc=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}))});
 socket.onmessage=event=>{
  const message=JSON.parse(event.data);if(message.id){const call=pending.get(message.id);pending.delete(message.id);if(message.error)call.reject(message.error);else call.resolve(message.result)}
  if(message.method==='Runtime.exceptionThrown')errors.push(message.params);
  if(message.method==='Fetch.requestPaused')handle(message.params).catch(error=>errors.push(String(error)));
 };
 async function handle({requestId,request}){
  let response;if(request.url.startsWith(api)){
   if(offline){await rpc('Fetch.failRequest',{requestId,errorReason:'InternetDisconnected'});return}
   else response=await worker.fetch(new Request(request.url,{method:request.method,headers:request.headers,...(request.postData?{body:request.postData}:{})}),env);
  }else if(request.url.startsWith(site))response=new Response(html,{headers:{'content-type':'text/html; charset=utf-8'}});
  else response=new Response('',{status:404});
  await rpc('Fetch.fulfillRequest',{requestId,responseCode:response.status,responseHeaders:[...response.headers].map(([name,value])=>({name,value})),body:Buffer.from(await response.arrayBuffer()).toString('base64')});
 }
 const evaluate=async expression=>{const response=await rpc('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});assert(!response.exceptionDetails,JSON.stringify(response.exceptionDetails));return response.result.value};
 const wait=async expression=>{for(let i=0;i<240;i++){if(await evaluate(expression))return;await sleep(50)}throw Error('Timed out: '+expression)};
 const upload=async file=>{const {root}=await rpc('DOM.getDocument'),{nodeId}=await rpc('DOM.querySelector',{nodeId:root.nodeId,selector:'#import-file'});await rpc('DOM.setFileInputFiles',{nodeId,files:[file]});await wait("!document.getElementById('workshop-source').hidden");await evaluate("document.getElementById('workshop-original').click()");await wait("document.getElementById('drawio-dialog').open")};
 const setText=async text=>{await evaluate(`(()=>{const input=document.getElementById('drawio-text');input.value=${JSON.stringify(text)};input.dispatchEvent(new Event('input',{bubbles:true}))})()`)};
 const saved=()=>wait("document.getElementById('drawio-cloud-status').textContent.startsWith('Buluta kaydedildi')");
 await rpc('Runtime.enable');await rpc('Page.enable');await rpc('Fetch.enable',{patterns:[{urlPattern:'*'}]});
 return{rpc,evaluate,wait,upload,setText,saved,async navigate(url){await rpc('Page.navigate',{url});await wait("document.getElementById('upload-button')!==null")},close(){if(socket.readyState===WebSocket.OPEN)socket.send(JSON.stringify({id:999999,method:'Browser.close'}));socket.close();process.kill()}};
}
let first,second;
try{
 const fixture=path.join(temp,'private.drawio');fs.writeFileSync(fixture,'<mxfile><diagram name="Ana sayfa"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/><mxCell id="a" parent="1" vertex="1" value="Başlangıç" style="rounded=1;html=1;"><mxGeometry x="10" y="10" width="180" height="80" as="geometry"/></mxCell></root></mxGraphModel></diagram></mxfile>');
 first=await launch('device-one');await first.navigate(site);await first.upload(fixture);await first.saved();
 const link=await first.evaluate("document.getElementById('drawio-cloud-link').value");assert(link.includes('#cloud=')&&link.includes('&key='));assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM diagrams').get().n,1);
 await first.setText('Birinci cihaz düzenlemesi');await first.wait("document.querySelector('#drawio-svg [data-cell-id=a] title').textContent==='Birinci cihaz düzenlemesi'");await first.saved();
 assert(sqlite.prepare('SELECT xml FROM diagrams').get().xml.includes('Birinci cihaz düzenlemesi'));
 await first.evaluate("document.getElementById('drawio-workshop').click();document.getElementById('edit-button').click();document.getElementById('node-owner').value='Paylaşılan sorumlu';document.getElementById('node-form').requestSubmit()");await first.saved();
 const workshopLink=await first.evaluate("document.getElementById('workshop-link').value");assert(workshopLink.includes('view=workshop'));
 second=await launch('device-two');await second.navigate(workshopLink);await second.wait("!document.getElementById('workshop-source').hidden&&document.getElementById('panel').textContent.includes('Paylaşılan sorumlu')");assert.equal(await second.evaluate("document.getElementById('drawio-dialog').open"),false,'Shared workshop links open in the screenshot-style view.');
 await first.evaluate("document.getElementById('workshop-original').click()");await second.evaluate("document.getElementById('workshop-original').click()");
 await second.setText('İkinci cihazın güncel düzenlemesi');await second.wait("document.querySelector('#drawio-svg [data-cell-id=a] title').textContent.includes('İkinci cihazın')");await second.saved();
 await first.setText('Birinci cihazdaki çakışan değişiklik');await first.wait("!document.getElementById('drawio-cloud-fork').hidden");
 assert(sqlite.prepare('SELECT xml FROM diagrams').get().xml.includes('İkinci cihazın güncel düzenlemesi'),'Stale saves never overwrite another device.');
 assert.equal(await first.evaluate("document.getElementById('drawio-text').value"),'Birinci cihazdaki çakışan değişiklik','The local edit survives a conflict.');
 await first.evaluate("document.getElementById('drawio-cloud-fork').click()");await first.saved();assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM diagrams').get().n,2);
 offline=true;await first.setText('Bağlantı yokken kaybolmayan değişiklik');await first.wait("document.getElementById('drawio-cloud-status').textContent.includes('cihazda korunuyor')");
 const before=await first.evaluate('performance.timeOrigin');await first.rpc('Page.reload');await first.wait(`performance.timeOrigin!==${before}&&document.getElementById('drawio-dialog')?.open&&document.getElementById('drawio-text')?.value==='Bağlantı yokken kaybolmayan değişiklik'`);
 offline=false;await first.evaluate("document.getElementById('drawio-cloud').click()");await first.saved();assert(sqlite.prepare('SELECT xml FROM diagrams WHERE xml LIKE ?').get('%Bağlantı yokken kaybolmayan değişiklik%'));
 assert.deepEqual(errors,[]);console.log('PASS: Automatic cloud creates and updates, independent device access, conflict protection and cloud forks, offline local saves, reload recovery and reconnection.');
}finally{first?.close();second?.close();sqlite.close()}
