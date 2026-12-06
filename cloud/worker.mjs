// Private diagrams are addressed by random ID and a separate 256-bit edit key.
// Keys are hashed in D1. No document listing or unauthenticated document reads.
const MAX_XML_BYTES=1500000;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TOKEN=/^[A-Za-z0-9_-]{43}$/;
const encoder=new TextEncoder();
async function hash(value){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value)))].map(n=>n.toString(16).padStart(2,'0')).join('')}
function output(body,status,origin){return new Response(status===204?null:JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','access-control-allow-origin':origin,'access-control-allow-methods':'GET, POST, PUT, OPTIONS','access-control-allow-headers':'authorization, content-type','access-control-max-age':'600','vary':'Origin','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}})}
async function bodyJSON(request){
 const reader=request.body?.getReader();if(!reader)throw Error('İstek gövdesi boş.');const chunks=[];let size=0;
 try{while(true){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>4000000)throw Error('İstek çok büyük.');chunks.push(part.value)}}finally{await reader.cancel().catch(()=>{})}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}return JSON.parse(new TextDecoder().decode(bytes));
}
function validateDocument(body){
 if(typeof body.name!=='string'||!body.name.trim()||body.name.length>200)throw Error('Dosya adı geçersiz.');
 if(typeof body.xml!=='string'||!/^\s*(?:<\?xml[^>]*>\s*)?<mxfile[\s>]/.test(body.xml)||/<!DOCTYPE|<!ENTITY/i.test(body.xml))throw Error('Draw.io XML verisi geçersiz.');
 if(encoder.encode(body.xml).byteLength>MAX_XML_BYTES)throw Error('Bulut kaydı en fazla 1,5 MB olabilir. Büyük dosyalar cihazda düzenlenebilir ve indirilebilir.');
}
function publicDocument(row){return {id:row.id,name:row.name,xml:row.xml,version:row.version,updatedAt:row.updated_at}}
export default {
 async fetch(request,env){
  const origin=request.headers.get('Origin')||'';
  if(origin!==env.ALLOWED_ORIGIN)return new Response('Forbidden',{status:403});
  const respond=(body,status=200)=>output(body,status,origin),url=new URL(request.url);
  if(request.method==='OPTIONS')return output(null,204,origin);
  if(url.pathname==='/health'&&request.method==='GET')return respond({ok:true});
  if(url.pathname==='/diagrams'&&request.method!=='POST')return respond({error:'Yöntem desteklenmiyor.'},405);
  const match=url.pathname.match(/^\/diagrams\/([0-9a-f-]+)$/i),id=match?.[1];
  if(url.pathname!=='/diagrams'&&(!id||!UUID.test(id)))return respond({error:'Kayıt bulunamadı.'},404);
  try{
   if(request.method==='POST'&&url.pathname==='/diagrams'){
    let body;try{body=await bodyJSON(request);validateDocument(body);if(!UUID.test(body.id)||!TOKEN.test(body.token))throw Error('Kayıt anahtarı geçersiz.')}catch(err){return respond({error:err.message},400)}
    const tokenHash=await hash(body.token),existing=await env.DB.prepare('SELECT * FROM diagrams WHERE id = ? AND token_hash = ?').bind(body.id,tokenHash).first();if(existing)return respond(publicDocument(existing));
    const now=Date.now(),day=Math.floor(now/86400000)*86400000,creatorHash=await hash((request.headers.get('CF-Connecting-IP')||'unknown')+'|'+new Date(now).toISOString().slice(0,10));
    // Bound public creation to keep this small, free deployment within its capacity.
    const insert=await env.DB.prepare(`INSERT INTO diagrams (id, token_hash, name, xml, version, created_at, updated_at, creator_hash)
      SELECT ?, ?, ?, ?, 1, ?, ?, ?
      WHERE (SELECT COUNT(*) FROM diagrams) < 200
      AND (SELECT COUNT(*) FROM diagrams WHERE created_at >= ?) < 100
      AND (SELECT COUNT(*) FROM diagrams WHERE creator_hash = ? AND created_at >= ?) < 20
      ON CONFLICT(id) DO NOTHING`).bind(body.id,tokenHash,body.name,body.xml,now,now,creatorHash,day,creatorHash,day).run();
    if(!insert.meta.changes)return respond({error:'Yeni bulut kaydı sınırına ulaşıldı. Mevcut dosyalarınızı düzenleyebilir veya .drawio olarak indirebilirsiniz.'},429);
    return respond({id:body.id,name:body.name,xml:body.xml,version:1,updatedAt:now},201);
   }
   const token=request.headers.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1];if(!token)return respond({error:'Bu şema için kayıt bağlantısı gerekli.'},401);
   const tokenHash=await hash(token),current=await env.DB.prepare('SELECT * FROM diagrams WHERE id = ? AND token_hash = ?').bind(id,tokenHash).first();
   if(!current)return respond({error:'Kayıt bulunamadı veya bağlantı anahtarı geçersiz.'},404);
   if(request.method==='GET')return respond(publicDocument(current));
   if(request.method==='PUT'){
    let body;try{body=await bodyJSON(request);validateDocument(body);if(!Number.isInteger(body.version)||body.version<1)throw Error('Kayıt sürümü geçersiz.')}catch(err){return respond({error:err.message},400)}
    if(current.xml===body.xml&&current.name===body.name)return respond(publicDocument(current));
    const now=Date.now(),update=await env.DB.prepare('UPDATE diagrams SET name = ?, xml = ?, version = version + 1, updated_at = ? WHERE id = ? AND token_hash = ? AND version = ?').bind(body.name,body.xml,now,id,tokenHash,body.version).run();
    if(!update.meta.changes)return respond({error:'Bu şema başka bir cihazda değiştirildi. Yerel değişiklikleriniz korunuyor. Buluttaki sürümü açın veya yeni bir bulut kopyası oluşturun.'},409);
    return respond({id,name:body.name,xml:body.xml,version:body.version+1,updatedAt:now});
   }
   return respond({error:'Yöntem desteklenmiyor.'},405);
  }catch{return respond({error:'Bulut kaydı şu an yapılamadı. Değişiklikleriniz cihazınızda kalır; daha sonra tekrar deneyin.'},503)}
 }
};
