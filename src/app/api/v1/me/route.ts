import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { hashApiKey } from '@/lib/crypto';
export async function GET(req:Request) {
 const token=req.headers.get('authorization')?.replace(/^Bearer\s+/i,'');
 if(!token)return NextResponse.json({error:'Unauthorized'},{status:401});
 const admin=createAdminClient();const {data:key}=await admin.from('api_keys').select('user_id,revoked_at,expires_at').eq('key_hash',hashApiKey(token)).single();
 if(!key||key.revoked_at||(key.expires_at&&new Date(key.expires_at)<new Date()))return NextResponse.json({error:'Unauthorized'},{status:401});
 const {data:profile}=await admin.from('profiles').select('plan,created_at').eq('id',key.user_id).single();
 return NextResponse.json({id:key.user_id,plan:profile?.plan||'free'});
}
