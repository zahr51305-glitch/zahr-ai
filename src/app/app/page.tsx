import { requireUser } from '@/lib/auth';
import { AppShell } from '@/components/app-shell';
import { Chat } from '@/components/chat';
export default async function AppPage() {
 const {user,supabase}=await requireUser();
 const {data:chats}=await supabase.from('chats').select('id,title,updated_at').eq('user_id',user.id).is('archived_at',null).order('updated_at',{ascending:false}).limit(30);
 return <AppShell active="/app"><div className="content" style={{maxWidth:900}}><Chat initialChats={chats||[]}/></div></AppShell>;
}
