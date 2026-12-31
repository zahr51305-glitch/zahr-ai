import {requireFounder} from '@/lib/auth';
import {AppShell} from '@/components/app-shell';
export default async function AdminPage(){
 const {supabase}=await requireFounder();
 const [users,keys,requests,pending]=await Promise.all([
  supabase.from('profiles').select('*',{count:'exact',head:true}),
  supabase.from('api_keys').select('*',{count:'exact',head:true}),
  supabase.from('api_requests').select('*',{count:'exact',head:true}),
  supabase.from('subscription_requests').select('id,user_id,plan,status,created_at').eq('status','pending').order('created_at',{ascending:true})
 ]);
 return <AppShell active="/app/admin" title="Founder Panel"><div className="content stack"><h1 className="title">Founder Panel</h1><p className="muted">Akses terbatas untuk Founder. Perubahan paket dilakukan manual dan dicatat.</p><div className="grid">{[['Total users',users.count],['API keys',keys.count],['API requests',requests.count]].map(([n,v])=><div className="card" key={String(n)}><div className="muted">{n}</div><h2>{v??0}</h2></div>)}</div><div className="card"><h3>Permintaan aktivasi paket</h3>{(pending.data||[]).length===0?<p className="muted">Tidak ada permintaan pending.</p>:(pending.data||[]).map(p=><p key={p.id}>{p.user_id} · {p.plan} · {p.status} · {new Date(p.created_at).toLocaleString('id-ID')}</p>)}</div><p className="muted">Kontrol mapping model dan aktivasi paket tersedia melalui tabel terproteksi. Jangan pernah membuka service-role key ke browser.</p></div></AppShell>;
}
