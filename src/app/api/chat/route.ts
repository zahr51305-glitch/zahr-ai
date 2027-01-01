import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getUpstreamModel, callOpenRouter } from '@/lib/openrouter';

const schema=z.object({
  chat_id:z.string().uuid().nullable().optional(),
  message:z.string().max(12000).default(''),
  model:z.string().default('zahr-mini'),
  attachments:z.array(z.object({
    type:z.string().regex(/^image\/(png|jpeg|webp|gif)$/),
    data_url:z.string().max(11000000),
  })).max(4).default([]),
}).refine(v=>v.message.trim().length>0||v.attachments.length>0);

export async function POST(req:Request) {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});

  let parsed;
  try{parsed=schema.parse(await req.json());}
  catch{return NextResponse.json({error:'Payload tidak valid'},{status:400});}

  const {chat_id,message,model,attachments}=parsed;
  const userMessage=message.trim()||'Tolong analisis gambar yang saya lampirkan.';
  if(attachments.some(a=>!a.data_url.startsWith(`data:${a.type};base64,`)))
    return NextResponse.json({error:'Format lampiran tidak valid.'},{status:400});

  let id=chat_id;
  if(id){
    const {data:owned}=await supabase.from('chats').select('id').eq('id',id).eq('user_id',user.id).single();
    if(!owned)return NextResponse.json({error:'Chat tidak ditemukan'},{status:404});
  }else{
    const {data,error}=await supabase.from('chats').insert({user_id:user.id,title:userMessage.slice(0,70)||'New chat'}).select('id').single();
    if(error||!data)return NextResponse.json({error:'Gagal membuat chat'},{status:500});
    id=data.id;
  }

  const {error:saveError}=await supabase.from('messages').insert({chat_id:id,user_id:user.id,role:'user',content:userMessage,model_alias:model});
  if(saveError)return NextResponse.json({error:'Gagal menyimpan pesan'},{status:500});
  const {data:history}=await supabase.from('messages').select('role,content').eq('chat_id',id).order('created_at',{ascending:true}).limit(30);

  let upstream:string;
  try{upstream=await getUpstreamModel(model);}
  catch{return NextResponse.json({error:'Model belum diaktifkan Founder atau belum memiliki mapping.'},{status:503});}

  let upstreamResponse:Response;
  const historyRows=history||[];
  const historyMessages=(attachments.length?historyRows.slice(0,-1):historyRows).map(m=>({role:m.role,content:m.content}));
  const imageMessage=attachments.length?[{role:'user',content:[{type:'text',text:userMessage},...attachments.map(a=>({type:'image_url',image_url:{url:a.data_url}}))]}]:[];
  try{upstreamResponse=await callOpenRouter({model:upstream,messages:[...historyMessages,...imageMessage],stream:true});}
  catch{return NextResponse.json({error:'OpenRouter belum dikonfigurasi.'},{status:503});}

  if(!upstreamResponse.ok){
    const rawDetail=await upstreamResponse.text();
    let providerDetail=rawDetail;
    try{const parsed=JSON.parse(rawDetail);providerDetail=parsed?.error?.message||parsed?.message||rawDetail;}catch{}
    console.error('[ZAHR_OPENROUTER_ERROR]',upstreamResponse.status,providerDetail);
    return NextResponse.json({
      error:upstreamResponse.status===429?'Kuota upstream habis. Coba lagi nanti.':'Provider AI gagal memproses permintaan.',
      detail:providerDetail.slice(0,500),
      provider_status:upstreamResponse.status,
    },{status:upstreamResponse.status===429?429:502});
  }

  const encoder=new TextEncoder();
  let fullAnswer='';
  const stream=new ReadableStream({
    async start(controller){
      const reader=upstreamResponse.body?.getReader();
      if(!reader){controller.close();return;}
      const decoder=new TextDecoder();
      let pending='';
      try{
        while(true){
          const {done,value}=await reader.read();
          pending+=decoder.decode(value,{stream:!done});
          const lines=pending.split(/\r?\n/);
          pending=lines.pop()||'';
          for(const line of lines){
            if(!line.startsWith('data:'))continue;
            const raw=line.slice(5).trim();
            if(!raw||raw==='[DONE]')continue;
            try{const obj=JSON.parse(raw);fullAnswer+=obj.choices?.[0]?.delta?.content||'';}catch{}
            controller.enqueue(encoder.encode(`data: ${raw}\n\n`));
          }
          if(done)break;
        }
        if(pending.trim().startsWith('data:')){
          const raw=pending.trim().slice(5).trim();
          if(raw&&raw!=='[DONE]'){
            try{const obj=JSON.parse(raw);fullAnswer+=obj.choices?.[0]?.delta?.content||'';}catch{}
            controller.enqueue(encoder.encode(`data: ${raw}\n\n`));
          }
        }
        if(fullAnswer){
          await supabase.from('messages').insert({chat_id:id,user_id:user.id,role:'assistant',content:fullAnswer,model_alias:model});
          await supabase.from('chats').update({updated_at:new Date().toISOString()}).eq('id',id).eq('user_id',user.id);
        }
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({chat_id:id})}\n\n`));
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      }catch{controller.error(new Error('Stream interrupted'));}
    },
  });
  return new Response(stream,{headers:{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-cache, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'}});
}
