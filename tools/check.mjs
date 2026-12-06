import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(script);
const data = JSON.parse(html.match(/<script id="project-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
assert.equal(data.nodes.length, 35);
assert.equal(data.phases.length, 9);
assert.equal(data.variants.length, 3);
assert.deepEqual(data, JSON.parse(fs.readFileSync(new URL('../project.json', import.meta.url), 'utf8')));
assert(!html.includes('src="http'));
console.log('PASS: JavaScript syntax, embedded data, no external runtime assets.');
// Exercise the actual data validation and exported notebook compiler without a browser.
const cutoff = script.indexOf(" $('export-html').onclick");
assert(cutoff > 0);
const context = vm.createContext({
  document: {getElementById: id => id === 'project-data' ? {textContent: JSON.stringify(data)} : null},
  location: {pathname:'/shot-flow-studio/',href:'https://example.com/shot-flow-studio/'},
  localStorage: {getItem:()=>null},
  TextEncoder, URL, URLSearchParams, btoa: value=>Buffer.from(value,'binary').toString('base64'),
});
vm.runInContext(script.slice(0,cutoff)+ 'globalThis.api={validate,notebook,injectData,layout,cleanData};})();', context);
const {api}=context;
api.validate(data);
assert.throws(()=>api.validate({...data,variants:['one']}));
const broken=structuredClone(data);broken.nodes[0].next='missing';assert.throws(()=>api.validate(broken));
const brokenExtra=structuredClone(data);brokenExtra.nodes[0].extraConnections=[{target:'missing',label:'Ek yol'}];assert.throws(()=>api.validate(brokenExtra));
const unsafe=structuredClone(data);unsafe.nodes[0].link='javascript:alert(1)';assert.throws(()=>api.validate(unsafe));
const edited=structuredClone(data);edited.title="İçerik ''' </script><img src=x>";edited.nodes[0].variantDetails={'1':'İkinci shot açıklaması'};
api.validate(edited);
const template=fs.readFileSync(new URL('../template.html',import.meta.url),'utf8');
const exported=api.injectData(template,edited);
const decoded=JSON.parse(exported.match(/<script id="project-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
assert.equal(decoded.title,edited.title);
const notebook=api.notebook(edited,template);
const qa=fs.mkdtempSync(path.join(os.tmpdir(),'shot-flow-check-'));
fs.writeFileSync(path.join(qa,'proje.ipynb'),JSON.stringify(notebook));
const python=process.env.SHOT_PYTHON || 'python';
const drawioCheck=spawnSync(python,['-X','utf8',fileURLToPath(new URL('./check_drawio.py',import.meta.url))],{encoding:'utf8',env:{...process.env,PYTHONIOENCODING:'utf-8'}});
assert.equal(drawioCheck.status,0,drawioCheck.stderr);
console.log(drawioCheck.stdout.trim());
const code=notebook.cells.filter(c=>c.cell_type==='code').map(c=>c.source.join('')).join('\n');
fs.writeFileSync(path.join(qa,'run.py'),code);
const run=spawnSync(python,[path.join(qa,'run.py')],{cwd:qa,encoding:'utf8',env:{...process.env,PYTHONIOENCODING:'utf-8'}});
assert.equal(run.status,0,run.stderr);
const rebuilt=fs.readFileSync(path.join(qa,'index.html'),'utf8');
const rebuiltData=JSON.parse(rebuilt.match(/<script id="project-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
assert.equal(rebuiltData.title,edited.title);
assert.equal(rebuiltData.nodes[0].variantDetails['1'],'İkinci shot açıklaması');
new vm.Script(rebuilt.match(/<script>([\s\S]*?)<\/script>/)[1]);
console.log('PASS: Invalid imports/unsafe links rejected; Turkish text, special characters and variant edits survive HTML export and actual Python notebook execution.');
