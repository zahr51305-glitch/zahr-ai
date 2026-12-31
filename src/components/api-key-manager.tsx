'use client';
import {useState} from 'react';
type Key={id:string;name:string;prefix:string;created_at:string;revoked_at:string|null};
export function ApiKeyManager({initial}:{initial:Key[]}) {
 const [keys,setKeys]=useState(initial);const [name,setName]=useState('');const [secret,setSecret]=useState('');
 async function create(){const r=await fetch('/api/account/api-keys',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name})});const j=await r.json();if(!r.ok){alert(j.error);return;}setSecret(j.key);setKeys([j.record,...keys]);setName('');}
 async function revoke(id:string){const r=await fetch(`/api/account/api-keys/${id}`,{method:'DELETE'});if(r.ok)setKeys(keys.map(k=>k.id===id?{...k,revoked_at:new Date().toISOString()}:k));}
 return <div className="stack"><div className="card stack"><h3>Buat API Key</h3><input className="field" value={name} onChange={e=>setName(e.target.value)} placeholder="Nama key"/><button className="btn primary" onClick={()=>void create()}>Generate API Key</button>{secret&&<div className="stack"><strong>Salin sekarang. Secret tidak akan ditampilkan lagi.</strong><code style={{overflowWrap:'anywhere'}}>{secret}</code><button className="btn" onClick={()=>void navigator.clipboard.writeText(secret)}>Copy key</button></div>}</div>
 {keys.map(k=><div className="card row" key={k.id} style={{justifyContent:'space-between'}}><div><strong>{k.name}</strong><p className="muted">{k.prefix}•••• · {k.revoked_at?'Revoked':'Active'}</p></div>{!k.revoked_at&&<button className="btn" onClick={()=>void revoke(k.id)}>Revoke</button>}</div>)}</div>;
}
