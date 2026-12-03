import {videoUrl} from '@/lib/storage';
export const runtime='nodejs';
export async function GET(_:Request,{params}:{params:Promise<{episode:string}>}){
 const {episode}=await params;
 if(!/^[0-9]$/.test(episode)) return Response.json({error:'Invalid episode'},{status:400});
 try{return Response.json({url:await videoUrl(Number(episode))},{headers:{'Cache-Control':'private, no-store'}})}catch{return Response.json({error:'Video unavailable'},{status:502});}
}
