'use client';
import { useState } from 'react';
import { Send, Plus, RefreshCw } from 'lucide-react';

type ChatRow={id:string;title:string;updated_at:string};
type Msg={role:'user'|'assistant';content:string};
export function Chat({initialChats}:{initialChats:ChatRow[]}) {
 const [chatId,setChatId]=useState<string|null>(null);
 const [chats,setChats]=useState(initialChats);
 const [messages,setMessages]=useState<Msg[]>([]);
 const [text,setText]=useState('');
 const [model,setModel]=useState('zahr-mini');
 const [busy,setBusy]=useState(false);
 async function loadChat(id:string) {
  setChatId(id); const r=await fetch(`/api/chats/${id}`); const j=await r.json();
  if(r.ok)setMessages(j.messages||[]);
 }
 async function send() {
  const prompt=text.trim(); if(!prompt||busy)return;
  setText(''); setBusy(true);
  const next=[...messages,{role:'user' as const,content:prompt}];
  setMessages([...next,{role:'assistant',content:''}]);
  try {
   const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:chatId,message:prompt,model})});
   if (!response.ok) {
  const raw = await response.text();
  let j: any = {};
  try { j = JSON.parse(raw); } catch { j = { error: raw }; }
  throw new Error(
    [j.error || 'Request gagal', j.detail ? ('HTTP ' + (j.provider_status || response.status) + ': ' + j.detail) : '']
      .filter(Boolean).join(' — ')
  );
}
   const reader=response.body?.getReader(); if(!reader)throw new Error('Stream tidak tersedia');
   const decoder=new TextDecoder(); let answer='';
   while(true){const {done,value}=await reader.read();if(done)break;const chunk=decoder.decode(value,{stream:true});
    for(const line of chunk.split('\n')){if(!line.startsWith('data: '))continue;const data=line.slice(6);if(data==='[DONE]')continue;try{const obj=JSON.parse(data);if(obj.error)throw new Error(obj.error);answer+=obj.choices?.[0]?.delta?.content||'';setMessages([...next,{role:'assistant',content:answer}]);if(obj.chat_id&&!chatId)setChatId(obj.chat_id);}catch(e){if(e instanceof Error&&e.message!=='Unexpected end of JSON input')throw e;}}
   }
   const list=await fetch('/api/chats');const lj=await list.json();if(list.ok)setChats(lj.chats||[]);
  } catch(e){setMessages([...next,{role:'assistant',content:`Error: ${e instanceof Error?e.message:'Unknown error'}`}]);}
  finally{setBusy(false);}
 }
 return <div className="chatbox"><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap'}}><div><h1 className="title">{chatId?'Percakapan':'Apa yang ingin kamu lakukan?'}</h1><p className="muted" style={{fontSize:13}}>Zahr AI siap membantu.</p></div><div className="row"><select className="field" style={{width:155}} value={model} onChange={e=>setModel(e.target.value)}>{['zahr-mini','zahr-extra','zahr-pro','zahr-water','zahr-helium','zahr-luminar','zahr-pentagon'].map(x=><option key={x} value={x}>{x.replace('zahr-','Zahr ')}</option>)}</select><button className="btn" onClick={()=>{setChatId(null);setMessages([])}}><Plus size={15}/> Chat baru</button></div></div>
 <div className="messages">{messages.length===0?<div className="muted" style={{textAlign:'center',padding:'70px 10px'}}>Mulai percakapan baru atau pilih riwayat di bawah.</div>:messages.map((m,i)=><div key={i} className={`bubble ${m.role==='user'?'userbubble':'assistantbubble'}`}>{m.content|| (busy?'Mengetikâ€¦':'')}</div>)}</div>
 <div className="composer"><textarea value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();void send()}}} placeholder="Kirim pesan ke Zahr AIâ€¦" disabled={busy}/><button className="btn primary" onClick={()=>void send()} disabled={busy||!text.trim()}><Send size={16}/></button></div>
 <div style={{paddingTop:14}}><div className="navlabel">Recents</div>{chats.slice(0,8).map(c=><button key={c.id} className="navbutton" onClick={()=>void loadChat(c.id)}>{c.title||'New chat'}</button>)}</div>
 </div>;
}
