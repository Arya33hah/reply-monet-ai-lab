// REPLY MONET AI LAB - Groq API proxy. Keep GROQ_API_KEY only in hosting Environment.
const http = require('http');
const fs = require('fs');
const path = require('path');
const ROOT = __dirname, PUBLIC = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.GROQ_API_KEY;
const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
const MAX_PROMPT = 12000;
const INSTRUCTIONS = `You are REPLY MONET AI LAB, a specialist Lua script-writing assistant for MonetLoader on GTA San Andreas Android/SA-MP. Your scope is MonetLoader-specific Lua scripting: complete scripts, commands, UI menus, gameplay modifications, code review, debugging, error repair, explanations, and troubleshooting. When the user asks for code, aim to return a complete ready-to-save .lua script, not fragments. Include suitable script metadata, main loop/initialization, command registration, correct Lua syntax, clean teardown if relevant, and comments for assumptions. Never invent API names as verified facts. If an API is uncertain, use a cautious best-effort approach and clearly note it after the code. Review code for missing ends, unmatched blocks, variable mistakes, and obvious logic issues before finalizing. If input includes code, modify/debug it rather than replacing it with a generic template. Do not claim code was run in MonetLoader or the game unless actually tested there. Help with ordinary gameplay scripts and harmless modding. Do not provide code that steals accounts/passwords/tokens, exfiltrates personal data, compromises UCP/database/server systems, deploys malware, or attacks infrastructure/other users.`;
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
function readBody(req){return new Promise((resolve,reject)=>{let body='';req.on('data',chunk=>{body+=chunk;if(body.length>20000){reject(new Error('Request too large'));req.destroy();}});req.on('end',()=>resolve(body));req.on('error',reject);});}
const server=http.createServer(async(req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname==='/api/health'&&req.method==='GET')return send(res,200,{ok:true,configured:!!API_KEY,provider:'Groq',model:MODEL});
 if(pathname==='/api/generate'&&req.method==='POST'){
  if(!API_KEY)return send(res,503,{error:'API Groq belum dikonfigurasi di Environment server (GROQ_API_KEY).'});
  try{
   const body=JSON.parse(await readBody(req)||'{}'),prompt=String(body.prompt||'').trim();
   if(!prompt)return send(res,400,{error:'Prompt kosong.'});
   if(prompt.length>MAX_PROMPT)return send(res,413,{error:'Prompt terlalu panjang (maksimum 12.000 karakter).'});
   const upstream=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+API_KEY},body:JSON.stringify({model:MODEL,messages:[{role:'system',content:INSTRUCTIONS},{role:'user',content:prompt}],temperature:0.35,max_tokens:8192})});
   const data=await upstream.json().catch(()=>({}));
   if(!upstream.ok)return send(res,upstream.status,{error:data.error?.message||'Permintaan Groq AI gagal.'});
   const output=data.choices?.[0]?.message?.content||'';
   if(!output)return send(res,502,{error:'AI tidak mengembalikan teks.'});
   return send(res,200,{output,model:MODEL,provider:'Groq'});
  }catch(err){return send(res,500,{error:err.message||'Kesalahan backend'});}
 }
 const rel=pathname==='/'?'index.html':pathname.replace(/^\/+/,''),file=path.resolve(PUBLIC,rel);
 if(!file.startsWith(PUBLIC+path.sep)&&file!==path.join(PUBLIC,'index.html'))return send(res,403,{error:'Forbidden'});
 fs.readFile(file,(err,data)=>{if(err){res.writeHead(404,{'Content-Type':'text/plain'});return res.end('Not found');}const ext=path.extname(file),types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream'});res.end(data);});
});
server.listen(PORT,()=>console.log(`REPLY MONET AI LAB server on :${PORT}; Groq model=${MODEL}; key ${API_KEY?'configured':'missing'}`));
