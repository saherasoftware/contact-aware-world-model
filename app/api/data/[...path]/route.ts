import {readFile} from 'node:fs/promises';
import path from 'node:path';
export const runtime='nodejs';
export async function GET(_:Request,{params}:{params:Promise<{path:string[]}>}){
 const {path:parts}=await params;
 if(!parts.length||parts.some(p=>! /^[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9]+)?$/.test(p))) return new Response('Invalid path',{status:400});
 const ext=path.extname(parts.at(-1)!); const types:Record<string,string>={'.json':'application/json','.png':'image/png','.md':'text/plain; charset=utf-8','.pdf':'application/pdf'};
 if(!types[ext]||!['data','assets'].includes(parts[0])) return new Response('Not found',{status:404});
 try{const bytes=await readFile(path.join(process.cwd(),'research-data',...parts));return new Response(new Uint8Array(bytes),{headers:{'Content-Type':types[ext],'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})}catch{return new Response('Not found',{status:404});}
}
export async function HEAD(request:Request,context:{params:Promise<{path:string[]}>}){
 const response=await GET(request,context);return new Response(null,{status:response.status,headers:response.headers});
}
