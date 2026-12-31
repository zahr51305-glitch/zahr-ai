import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {createApiKey,hashApiKey} from '@/lib/crypto';
export async function POST(req:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
 const {name}=await req.json();const key=createApiKey();const admin=createAdminClient();
 const {data,error}=await admin.from('api_keys').insert({user_id:user.id,name:String(name||'API Key').slice(0,60),key_hash:hashApiKey(key),prefix:key.slice(0,16)}).select('id,name,prefix,created_at,revoked_at').single();
 if(error)return NextResponse.json({error:error.message},{status:500});
 return NextResponse.json({key,record:data});
}
