import { requireUser } from '@/lib/auth';
import { AppShell } from '@/components/app-shell';
import { ApiKeyManager } from '@/components/api-key-manager';
export default async function KeysPage(){
 const {user,supabase}=await requireUser();const {data}=await supabase.from('api_keys').select('id,name,prefix,created_at,revoked_at').eq('user_id',user.id).order('created_at',{ascending:false});
 return <AppShell active="/app/api-keys"><div className="content stack"><h1 className="title">API Keys</h1><p className="muted">Kelola akses API. Secret hanya ditampilkan satu kali saat dibuat.</p><ApiKeyManager initial={data||[]}/></div></AppShell>;
}
