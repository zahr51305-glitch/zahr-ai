import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getUpstreamModel, callOpenRouter } from '@/lib/openrouter';

const schema=z.object({chat_id:z.string().uuid().nullable().optional(),message:z.string().min(1).max(12000),model:z.string().default('zahr-mini')});
export async function POST(req:Request) {
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
 let parsed;try{parsed=schema.parse(await req.json())}catch{return NextResponse.json({error:'Payload tidak valid'},{status:400})}
 const {chat_id,message,model}=parsed;
 let id=chat_id;
 if(id){
  const {data:owned}=await supabase.from('chats').select('id').eq('id',id).eq('user_id',user.id).single();
  if(!owned)return NextResponse.json({error:'Chat tidak ditemukan'},{status:404});
 }else{
  const {data,error}=await supabase.from('chats').insert({user_id:user.id,title:message.slice(0,70)||'New chat'}).select('id').single();
  if(error||!data)return NextResponse.json({error:'Gagal membuat chat'},{status:500});id=data.id;
 }
 const {error:saveError}=await supabase.from('messages').insert({chat_id:id,user_id:user.id,role:'user',content:message,model_alias:model});
 if(saveError)return NextResponse.json({error:'Gagal menyimpan pesan'},{status:500});
 const {data:history}=await supabase.from('messages').select('role,content').eq('chat_id',id).order('created_at',{ascending:true}).limit(30);
 let upstream:string;
 try{upstream=await getUpstreamModel(model)}catch{return NextResponse.json({error:'Model belum diaktifkan Founder atau belum memiliki mapping.'},{status:503})}
 let upstreamResponse:Response;
 try{upstreamResponse=await callOpenRouter({model:upstream,messages:(history||[]).map(m=>({role:m.role,content:m.content})),stream:true})}
 catch{return NextResponse.json({error:'OpenRouter belum dikonfigurasi.'},{status:503})}
 if (!upstreamResponse.ok) {
  const rawDetail = await upstreamResponse.text();
  let providerDetail = rawDetail;
  try {
    const parsed = JSON.parse(rawDetail);
    providerDetail = parsed?.error?.message || parsed?.message || rawDetail;
  } catch {}
  console.error('[ZAHR_OPENROUTER_ERROR]', upstreamResponse.status, providerDetail);
  return NextResponse.json({
    error: upstreamResponse.status === 429
      ? 'Kuota upstream habis. Coba lagi nanti.'
      : 'Provider AI gagal memproses permintaan.',
    detail: providerDetail.slice(0, 500),
    provider_status: upstreamResponse.status
  }, { status: upstreamResponse.status === 429 ? 429 : 502 });
}
 const encoder=new TextEncoder();let fullAnswer='';
 const stream=new ReadableStream({
  async start(controller){
   const reader=upstreamResponse.body?.getReader();if(!reader){controller.close();return}
   const decoder=new TextDecoder();let pending='';
   try{
    while(true){const {done,value}=await reader.read();if(done)break;pending+=decoder.decode(value,{stream:true});
     const lines=pending.split('\n');pending=lines.pop()||'';
     for(const line of lines){if(!line.startsWith('data: '))continue;const raw=line.slice(6);
      if(raw==='[DONE]')continue;
      try{const obj=JSON.parse(raw);fullAnswer+=obj.choices?.[0]?.delta?.content||'';}catch{}
      controller.enqueue(encoder.encode(`data: ${raw}\n\n`));
     }
    }
    if(fullAnswer){await supabase.from('messages').insert({chat_id:id,user_id:user.id,role:'assistant',content:fullAnswer,model_alias:model});await supabase.from('chats').update({updated_at:new Date().toISOString()}).eq('id',id).eq('user_id',user.id);}
    controller.enqueue(encoder.encode(`data: ${JSON.stringify({chat_id:id})}\n\n`));controller.enqueue(encoder.encode('data: [DONE]\n\n'));controller.close();
   }catch{controller.error(new Error('Stream interrupted'))}
  }
 });
 return new Response(stream,{headers:{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-cache, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'}});
}
