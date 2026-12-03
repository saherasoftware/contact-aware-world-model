import 'server-only';
import {S3Client,GetObjectCommand} from '@aws-sdk/client-s3';
import {getSignedUrl} from '@aws-sdk/s3-request-presigner';
export async function videoUrl(episode:number){
 const {S3_ENDPOINT,S3_REGION,S3_BUCKET,S3_ACCESS_KEY_ID,S3_SECRET_ACCESS_KEY}=process.env;
 if(!S3_ENDPOINT||!S3_REGION||!S3_BUCKET||!S3_ACCESS_KEY_ID||!S3_SECRET_ACCESS_KEY) throw new Error('Storage not configured');
 const s3=new S3Client({endpoint:S3_ENDPOINT,region:S3_REGION,forcePathStyle:true,credentials:{accessKeyId:S3_ACCESS_KEY_ID,secretAccessKey:S3_SECRET_ACCESS_KEY}});
 return getSignedUrl(s3,new GetObjectCommand({Bucket:S3_BUCKET,Key:`episode_${String(episode).padStart(6,'0')}.mp4`,ResponseContentType:'video/mp4'}),{expiresIn:3600});
}
