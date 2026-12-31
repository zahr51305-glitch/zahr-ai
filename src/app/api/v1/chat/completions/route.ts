import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { hashApiKey } from '@/lib/crypto';
import { getUpstreamModel, callOpenRouter } from '@/lib/openrouter';
import { z } from 'zod';

const bodySchema=z.object({model:z.string(),messages:z.array(z.object({role:z.enum(['system','user','assistant']),content:z.string().max(12000)})).min(1).max(50),stream:z.boolean().optional().default(false),temperature:z.number().min(0).max(2).optional(),max_tokens:z.number().int().min(1).max(8192).optional()});
export async function POST(req:Request) {
 const token=req.headers.get('authorization')?.replace(/^Bearer\s+/i,'');
 if(!token||!token.startsWith('sk-zahr-'))return NextResponse.json({error:{message:'Invalid API key',type:'authentication_error'}},{status:401});
 const admin=createAdminClient();const digest=hashApiKey(token);
 const {data:key}=await admin.from('api_keys').select('id,user_id,revoked_at,expires_at').eq('key_hash',digest).single();
 if(!key||key.revoked_at||(key.expires_at&&new Date(key.expires_at)<new Date()))return NextResponse.json({error:{message:'Invalid or expired API key',type:'authentication_error'}},{status:401});
 const now=new Date().toISOString();const since=new Date(Date.now()-60000).toISOString();
 const {count}=await admin.from('api_requests').select('*',{count:'exact',head:true}).eq('api_key_id',key.id).gte('created_at',since);
 if((count||0)>=60)return NextResponse.json({error:{message:'Rate limit: maximum 60 requests per minute',type:'rate_limit_error'}},{status:429});
 let body;try{body=bodySchema.parse(await req.json())}catch{return NextResponse.json({error:{message:'Invalid request body',type:'invalid_request_error'}},{status:400})}
 let upstream;try{upstream=await getUpstreamModel(body.model)}catch{return NextResponse.json({error:{message:'Model unavailable',type:'model_not_found'}},{status:404})}
 const result=await callOpenRouter({...body,model:upstream});
 await admin.from('api_requests').insert({api_key_id:key.id,user_id:key.user_id,model_alias:body.model,status_code:result.status});
 if(!result.ok){const status=result.status===429?429:502;return NextResponse.json({error:{message:status===429?'Upstream quota exhausted':'Upstream provider error',type:'provider_error'}},{status})}
 if(body.stream)return new Response(result.body,{status:200,headers:{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','Connection':'keep-alive'}});
 const data=await result.json();return NextResponse.json(data);
}
