import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}) {
 const {id}=await params;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
 const {data:chat}=await supabase.from('chats').select('id').eq('id',id).eq('user_id',user.id).single();
 if(!chat)return NextResponse.json({error:'Not found'},{status:404});
 const {data:messages,error}=await supabase.from('messages').select('role,content,created_at').eq('chat_id',id).order('created_at');
 if(error)return NextResponse.json({error:error.message},{status:500});
 return NextResponse.json({messages});
}
export async function PATCH(req:Request,{params}:{params:Promise<{id:string}>}) {
 const {id}=await params;const body=await req.json();const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
 const updates:Record<string,unknown>={};
 if(typeof body.title==='string')updates.title=body.title.slice(0,100);
 if(body.archive===true)updates.archived_at=new Date().toISOString();
 if(body.archive===false)updates.archived_at=null;
 const {error}=await supabase.from('chats').update(updates).eq('id',id).eq('user_id',user.id);
 return error?NextResponse.json({error:error.message},{status:500}):NextResponse.json({ok:true});
}
export async function DELETE(_:Request,{params}:{params:Promise<{id:string}>}) {
 const {id}=await params;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
 const {error}=await supabase.from('chats').delete().eq('id',id).eq('user_id',user.id);
 return error?NextResponse.json({error:error.message},{status:500}):NextResponse.json({ok:true});
}
