import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
export async function DELETE(_:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
 const admin=createAdminClient();const {error}=await admin.from('api_keys').update({revoked_at:new Date().toISOString()}).eq('id',id).eq('user_id',user.id);
 return error?NextResponse.json({error:error.message},{status:500}):NextResponse.json({ok:true});
}
