import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { hashApiKey } from '@/lib/crypto';
export async function GET(req:Request) {
 const token=req.headers.get('authorization')?.replace(/^Bearer\s+/i,'');if(!token)return NextResponse.json({error:'Unauthorized'},{status:401});
 const admin=createAdminClient();const {data:key}=await admin.from('api_keys').select('id,user_id,revoked_at').eq('key_hash',hashApiKey(token)).single();
 if(!key||key.revoked_at)return NextResponse.json({error:'Unauthorized'},{status:401});
 const since=new Date(Date.now()-30*86400000).toISOString();
 const {count}=await admin.from('api_requests').select('*',{count:'exact',head:true}).eq('api_key_id',key.id).gte('created_at',since);
 return NextResponse.json({period:'30d',requests:count||0,rate_limit_per_minute:60});
}
