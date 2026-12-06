// Optional browser integration checks. Uses an installed Chrome/Chromium, no npm dependencies.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {deflateRawSync} from 'node:zlib';
import assert from 'node:assert/strict';

const root=fileURLToPath(new URL('../',import.meta.url));
const browserPath=process.env.SHOT_CHROME||[
 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
 '/usr/bin/chromium','/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(file=>fs.existsSync(file));
assert(browserPath,'Set SHOT_CHROME to your Chrome/Chromium executable.');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'shot-upload-check-'));
const browser=spawn(browserPath,['--headless=new','--remote-debugging-port=0',`--user-data-dir=${path.join(temp,'profile')}`,'--no-first-run','--no-default-browser-check','--window-size=1440,1080','about:blank'],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const fixture=(name,content)=>{const file=path.join(temp,name);fs.writeFileSync(file,content);return file};
const model=(label='Başlangıç')=>`<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/><mxCell id="a" parent="1" value="${label}" vertex="1" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;"><mxGeometry x="-100" y="-50" width="140" height="60" as="geometry"/></mxCell><mxCell id="b" parent="1" value="Bitiş" vertex="1" style="ellipse;"><mxGeometry x="-100" y="150" width="140" height="60" as="geometry"/></mxCell><mxCell id="e" edge="1" parent="1" source="a" target="b" value="Evet" style="edgeStyle=orthogonalEdgeStyle;html=1;"><mxGeometry relative="1" as="geometry"/></mxCell></root></mxGraphModel>`;
let socket;
try{
 const active=path.join(temp,'profile','DevToolsActivePort');for(let i=0;i<100&&!fs.existsSync(active);i++)await sleep(100);assert(fs.existsSync(active),'Browser did not start.');
 const port=fs.readFileSync(active,'utf8').split('\n')[0],tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();
 socket=new WebSocket(tabs.find(tab=>tab.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject});
 let serial=0;const pending=new Map(),errors=[],requests=[];let fileChooserCount=0;
 socket.onmessage=event=>{const message=JSON.parse(event.data);if(message.method==='Runtime.exceptionThrown')errors.push(message.params);if(message.method==='Network.requestWillBeSent')requests.push(message.params.request.url);if(message.method==='Page.fileChooserOpened')fileChooserCount++;if(message.id){const callback=pending.get(message.id);pending.delete(message.id);if(message.error)callback.reject(message.error);else callback.resolve(message.result)}};
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}))});
 const evaluate=async expression=>{const result=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});assert(!result.exceptionDetails,JSON.stringify(result.exceptionDetails));return result.result.value};
 const waitFor=async expression=>{for(let i=0;i<100;i++){if(await evaluate(expression))return;await sleep(50)}throw Error('Timed out: '+expression)};
 const upload=async file=>{await evaluate("document.getElementById('drawio-message').textContent='';document.getElementById('toast').textContent=''");const {root:doc}=await cdp('DOM.getDocument');const {nodeId}=await cdp('DOM.querySelector',{nodeId:doc.nodeId,selector:'#import-file'});await cdp('DOM.setFileInputFiles',{nodeId,files:[file]});await waitFor("document.getElementById('import-file').value===''")};
 const setField=(id,value)=>evaluate(`(()=>{const input=document.getElementById(${JSON.stringify(id)});input.value=${JSON.stringify(String(value))};input.dispatchEvent(new Event('input',{bubbles:true}))})()`);
 await cdp('Runtime.enable');await cdp('Page.enable');await cdp('Network.enable');await cdp('Page.setInterceptFileChooserDialog',{enabled:true});
 await cdp('Page.navigate',{url:pathToFileURL(path.join(root,'index.html')).href});await waitFor("document.querySelectorAll('.node').length===35");
 await evaluate("document.getElementById('upload-button').click()");await waitFor('true');assert.equal(fileChooserCount,1,'Main upload button opens file picker.');
 await upload(path.join(root,'flowchart.drawio'));await waitFor("document.getElementById('drawio-dialog').open");
 assert.equal(await evaluate("document.querySelectorAll('#drawio-svg .drawio-edge').length"),39);
 assert.equal(await evaluate("document.querySelectorAll('#drawio-svg .drawio-cell').length"),49);
 assert.equal(await evaluate("document.getElementById('node-count').textContent"),'35');
 assert(await evaluate("document.querySelector('#drawio-svg').getAttribute('viewBox').split(' ').every(n=>Number.isFinite(Number(n)))"));
 await evaluate("document.querySelector('#drawio-svg [data-cell-id=\"G9JLJqQwAPrisPn1PHuY-3\"]').dispatchEvent(new MouseEvent('click'))");
 assert((await evaluate("document.getElementById('drawio-detail').textContent")).includes('Spesifikasyon'));
 await evaluate("document.getElementById('drawio-zoom-in').click()");const zoomed=await evaluate("document.getElementById('drawio-zoom-label').textContent");await evaluate("document.getElementById('drawio-zoom-out').click()");assert.notEqual(await evaluate("document.getElementById('drawio-zoom-label').textContent"),zoomed);
 if(process.env.SHOT_BROWSER_SCREENSHOT){const capture=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(process.env.SHOT_BROWSER_SCREENSHOT,Buffer.from(capture.data,'base64'))}
 await evaluate("document.getElementById('drawio-upload').click()");await sleep(100);assert.equal(fileChooserCount,2,'Upload works inside the modal.');
 const first=model(),second=model('İkinci sayfa');
 const packed=deflateRawSync(Buffer.from(encodeURIComponent(second))).toString('base64');
 await upload(fixture('two-pages.drawio',`<mxfile><diagram name="Açık XML">${first}</diagram><diagram name="Sıkıştırılmış">${packed}</diagram></mxfile>`));
 assert.equal(await evaluate("document.getElementById('drawio-pages').options.length"),2);
 await evaluate("const pages=document.getElementById('drawio-pages');pages.value='1';pages.dispatchEvent(new Event('change'))");
 assert((await evaluate("document.getElementById('drawio-svg').textContent")).includes('İkinci sayfa'));
 assert.equal(await evaluate("document.querySelectorAll('#drawio-svg .drawio-edge').length"),1);
 assert((await evaluate("document.getElementById('drawio-svg').getAttribute('viewBox')")).startsWith('-'));
 await upload(fixture('standalone.xml',model()));assert.equal(await evaluate("document.querySelectorAll('#drawio-svg .drawio-cell').length"),2);
 await setField('drawio-text','Düzenlenen adım <b>özel metin</b>');
 await waitFor("document.querySelector('#drawio-svg [data-cell-id=a] title').textContent.includes('Düzenlenen adım')");
 await waitFor("document.getElementById('drawio-save-status').textContent.includes('otomatik kaydedildi')");
 await evaluate("document.getElementById('drawio-undo').click()");assert.equal(await evaluate("document.querySelector('#drawio-svg [data-cell-id=a] title').textContent"),'Başlangıç');
 await evaluate("document.getElementById('drawio-redo').click()");assert((await evaluate("document.querySelector('#drawio-svg [data-cell-id=a] title').textContent")).includes('Düzenlenen adım'));
 await setField('drawio-width',220);await setField('drawio-height',90);await setField('drawio-shape','diamond');await evaluate("document.getElementById('drawio-apply').click()");
 assert.equal(await evaluate("document.querySelector('#drawio-svg [data-cell-id=a] polygon')!==null"),true);
 assert.equal(await evaluate("document.getElementById('drawio-width').value"),'220');
 await evaluate("document.querySelector('#drawio-svg [data-cell-id=a]').scrollIntoView({block:'center',inline:'center'})");
 const drag=await evaluate("(()=>{const box=document.querySelector('#drawio-svg [data-cell-id=a]').getBoundingClientRect();return {x:box.x+box.width/2,y:box.y+box.height/2,scale:document.getElementById('drawio-svg').getScreenCTM().a,beforeX:Number(document.getElementById('drawio-x').value),beforeY:Number(document.getElementById('drawio-y').value)}})()");
 await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:drag.x,y:drag.y});await cdp('Input.dispatchMouseEvent',{type:'mousePressed',x:drag.x,y:drag.y,button:'left',clickCount:1});await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:drag.x+60,y:drag.y+30,button:'left',buttons:1});await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',x:drag.x+60,y:drag.y+30,button:'left',clickCount:1});
 assert.equal(await evaluate("Number(document.getElementById('drawio-x').value)"),Math.round(drag.beforeX+60/drag.scale));
 await evaluate("document.getElementById('drawio-add-node').click()");assert.equal(await evaluate("document.querySelectorAll('#drawio-svg .drawio-cell').length"),3);
 const newNode=await evaluate("document.querySelector('#drawio-svg .drawio-selected').dataset.cellId");
 await evaluate("document.getElementById('drawio-add-edge').click()");assert.equal(await evaluate("document.querySelectorAll('#drawio-svg .drawio-edge').length"),2);
 await setField('drawio-target','b');await evaluate("document.getElementById('drawio-apply').click();document.getElementById('drawio-delete').click()");assert.equal(await evaluate("document.querySelectorAll('#drawio-svg .drawio-edge').length"),1);
 await evaluate("document.getElementById('drawio-undo').click()");assert.equal(await evaluate("document.querySelectorAll('#drawio-svg .drawio-edge').length"),2);
 await evaluate(`document.querySelector('#drawio-svg [data-cell-id="${newNode}"]').dispatchEvent(new MouseEvent('click'));document.getElementById('drawio-delete').click()`);assert.equal(await evaluate("document.querySelectorAll('#drawio-svg .drawio-cell').length"),2);assert.equal(await evaluate("document.querySelectorAll('#drawio-svg .drawio-edge').length"),1);
 await waitFor("document.getElementById('drawio-save-status').textContent.includes('otomatik kaydedildi')");
 await cdp('Page.reload');await waitFor("document.getElementById('drawio-dialog').open&&document.querySelector('#drawio-svg [data-cell-id=a] title')?.textContent.includes('Düzenlenen adım')");
 assert.equal(await evaluate("document.querySelector('#drawio-svg [data-cell-id=a] polygon')!==null"),true,'Shape and edits survive a reload.');
 assert(await evaluate("document.getElementById('drawio-drafts').options.length>=3"),'Previously imported files remain available as separate drafts.');
 await evaluate("window.editorDownloads=[];const originalEditorURL=URL.createObjectURL.bind(URL);URL.createObjectURL=blob=>{window.editorDownloads.push(blob);return originalEditorURL(blob)};HTMLAnchorElement.prototype.click=function(){};document.getElementById('drawio-download').click()");
 const roundtrip=await evaluate('window.editorDownloads.at(-1).text()');assert(roundtrip.includes('Düzenlenen adım'));await upload(fixture('roundtrip.drawio',roundtrip));assert.equal(await evaluate("document.querySelector('#drawio-svg [data-cell-id=a] polygon')!==null"),true);
 const branches='<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/><mxCell id="group" parent="1" vertex="1" style="group;"><mxGeometry x="200" y="100" width="600" height="400" as="geometry"/></mxCell><object id="decision" label="Üç yol"><mxCell parent="group" vertex="1" style="rhombus;"><mxGeometry x="40" y="20" width="120" height="80" as="geometry"/></mxCell></object>'+[0,1,2].map(i=>`<mxCell id="node${i}" parent="group" vertex="1" value="Yol ${i}"><mxGeometry x="${i*180}" y="200" width="120" height="60" as="geometry"/></mxCell><mxCell id="edge${i}" parent="group" edge="1" source="decision" target="node${i}" value="Dal ${i}"><mxGeometry relative="1" as="geometry"/></mxCell>`).join('')+'</root></mxGraphModel>';
 await upload(fixture('branches.xml',branches));assert.equal(await evaluate("document.querySelectorAll('#drawio-svg .drawio-edge').length"),3);assert.equal(await evaluate("document.querySelector('#drawio-svg [data-cell-id=decision] polygon').getAttribute('points').split(' ')[0]"),'300,120');
 await evaluate("document.querySelector('#drawio-svg [data-cell-id=decision]').dispatchEvent(new MouseEvent('click'))");await setField('drawio-text','Güncel karar');await evaluate("document.getElementById('drawio-apply').click();document.getElementById('drawio-download').click()");
 const wrapped=await evaluate('window.editorDownloads.at(-1).text()');assert(wrapped.includes('label="Güncel karar"'),'Wrapped userObject labels are updated in their original representation.');assert(wrapped.includes('id="group"'));await upload(fixture('wrapped-roundtrip.drawio',wrapped));assert.equal(await evaluate("document.querySelectorAll('#drawio-svg .drawio-edge').length"),3,'All branches survive editing and round trips.');
 await upload(fixture('unsafe.drawio',model('&lt;img src=&quot;https://example.invalid/leak&quot; onerror=&quot;window.uploadPwned=1&quot;&gt;Güvenli metin&lt;script&gt;window.uploadPwned=1&lt;/script&gt;')));
 assert.equal(await evaluate('window.uploadPwned||0'),0);assert.equal(await evaluate("document.querySelectorAll('#drawio-svg image,#drawio-svg img,#drawio-svg script,#drawio-svg foreignObject').length"),0);
 assert(!requests.some(url=>url.includes('example.invalid')),'Uploaded HTML labels never fetch external assets.');
 assert((await evaluate("document.getElementById('drawio-svg').textContent")).includes('Güvenli metin'));
 await evaluate("window.testDownloads=[];const originalBlobURL=URL.createObjectURL.bind(URL);URL.createObjectURL=blob=>{window.testDownloads.push(blob);return originalBlobURL(blob)};HTMLAnchorElement.prototype.click=function(){};document.getElementById('drawio-export').click()");
 assert((await evaluate('window.testDownloads.at(-1).text()')).includes('Güvenli metin'));
 await evaluate("document.getElementById('drawio-dialog').close();document.getElementById('export-html').click()");
 assert.equal(await evaluate("(async()=>{const doc=new DOMParser().parseFromString(await window.testDownloads.at(-1).text(),'text/html');return doc.getElementById('drawio-svg').children.length})()"),0,'Project HTML export does not embed the separately uploaded diagram.');
 await evaluate("document.getElementById('open-drawio').click()");
 for(const [name,content,message]of[
  ['bad.xml','<mxfile><diagram>','XML okunamadı'],
  ['doctype.xml','<!DOCTYPE mxfile><mxfile/>','DTD/ENTITY'],
  ['empty.drawio','','dosya boş'],
  ['not-drawio.xml','<hello/>','Draw.io şeması değil'],
  ['broken-compressed.drawio','<mxfile><diagram>!!!!</diagram></mxfile>','Sıkıştırılmış'],
  ['large.drawio',' '.repeat(8*1024*1024+1),'8 MB'],
  ['bomb.drawio',`<mxfile><diagram>${deflateRawSync(Buffer.from('A'.repeat(8*1024*1024+1))).toString('base64')}</diagram></mxfile>`,'8 MB'],
 ]){await upload(fixture(name,content));assert((await evaluate("document.getElementById('drawio-message').textContent")).includes(message),name);assert.equal(await evaluate("document.querySelectorAll('#drawio-svg .drawio-cell').length"),2,'Invalid uploads preserve the previous diagram.')}
 await evaluate("document.getElementById('drawio-dialog').close();document.getElementById('open-drawio').click()");assert(await evaluate("document.getElementById('drawio-dialog').open"));
 await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await evaluate("document.getElementById('drawio-fit').click()");
 assert(await evaluate("document.getElementById('drawio-dialog').getBoundingClientRect().width<=window.innerWidth"));assert(await evaluate("document.getElementById('drawio-viewport').clientHeight>100"));
 const project=JSON.parse(fs.readFileSync(path.join(root,'project.json'),'utf8'));project.title='Arkadaşımın projesi';
 await evaluate('window.confirm=()=>false');await upload(fixture('project.json',JSON.stringify(project)));assert.notEqual(await evaluate("document.getElementById('project-title').textContent"),project.title);
 await evaluate('window.confirm=()=>true');await upload(path.join(temp,'project.json'));assert.equal(await evaluate("document.getElementById('project-title').textContent"),project.title);assert.equal(await evaluate("document.getElementById('drawio-dialog').open"),false);
 assert.deepEqual(errors,[]);console.log('PASS: Draw.io uploads and editing, autosave and reload, independent drafts, undo/redo, resize, drag, connections, deletion, XML round trips, wrapped metadata, compressed pages, safe labels, mobile and JSON imports.');
}finally{if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify({id:999999,method:'Browser.close'}));socket?.close();browser.kill()}
