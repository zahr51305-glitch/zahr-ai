'use client';
import Link from 'next/link';
import { useEffect,useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageSquarePlus,Image as ImageIcon,Library,Sparkles,Cpu,KeyRound,BookOpen,UserRound,SlidersHorizontal,Brain,Shield,Bell,FileText,CircleHelp,LogOut,ChevronRight,MoreHorizontal,Crown,Search,X } from 'lucide-react';
import { signOut } from '@/app/app/actions';
type ChatRow={id:string;title:string;updated_at:string};
const workspaceItems=[['New chat','/app',MessageSquarePlus],['Images','/app/images',ImageIcon],['Library','/app/library',Library],['Skills','/app/skills',Sparkles],['Explore models','/app/models',Cpu],['Plan','/app/account/upgrade',Crown]] as const;
const developerItems=[['API Keys','/app/api-keys',KeyRound],['API Documentation','/app/docs',BookOpen]] as const;
const settingItems=[['Account','/app/account',UserRound],['Personalization','/app/personalization',SlidersHorizontal],['Personality','/app/personality',SlidersHorizontal],['Memory','/app/memory',Brain],['Privacy & Security','/app/privacy',Shield],['Notifications','/app/notifications',Bell],['Policies','/app/policies',FileText],['Help Center','/app/help',CircleHelp]] as const;
export function Sidebar({active,onNavigate}:{active:string;onNavigate?:()=>void}) {
 const pathname=usePathname(); const [recent,setRecent]=useState<ChatRow[]>([]); const [showAll,setShowAll]=useState(false); const [settings,setSettings]=useState(false); const [plan,setPlan]=useState('Free');
 useEffect(()=>{let alive=true;fetch('/api/chats').then(r=>r.ok?r.json():null).then(j=>{if(alive&&j?.chats)setRecent(j.chats);}).catch(()=>{});fetch('/api/account/summary').then(r=>r.ok?r.json():null).then(j=>{if(alive&&j?.plan)setPlan(j.plan);}).catch(()=>{});return()=>{alive=false;};},[pathname]);
 const nav=(items:ReadonlyArray<readonly [string,string,React.ComponentType<{size?:number}>]>)=>items.map(([label,href,Icon])=><Link key={href} href={href} onClick={onNavigate} className={`side-link ${active===href?'active':''}`}><Icon size={17}/><span>{label}</span></Link>);
 return <div className="sidebar-inner">
  <div className="sidebar-brand-row"><Link href="/app" className="sidebar-brand" onClick={onNavigate}><span className="brand-symbol">Z</span><span>Zahr<span className="brand-ai"> AI</span></span></Link></div>
  <Link href="/app/search" className="sidebar-search" onClick={onNavigate}><Search size={16}/><span>Search chats</span><kbd>⌘ K</kbd></Link>
  <nav className="sidebar-nav"><div className="side-section-label">Workspace</div>{nav(workspaceItems)}
   <div className="side-section-label recent-heading">Recents <span>{recent.length}</span></div><div className="recent-list">{(showAll?recent:recent.slice(0,10)).map(c=><Link key={c.id} href={`/app?chat=${c.id}`} onClick={onNavigate} className="recent-link" title={c.title||'New chat'}><MessageSquarePlus size={15}/><span>{c.title||'New chat'}</span></Link>)}{recent.length===0&&<p className="sidebar-empty">Your conversations will appear here.</p>}</div>
   {recent.length>10&&<button className="side-link show-more" onClick={()=>setShowAll(v=>!v)}><MoreHorizontal size={17}/><span>{showAll?'Lebih sedikit':'Lainnya'}</span></button>}
   </nav>
  <div className="sidebar-bottom">{settings&&<div className="settings-popover"><div className="settings-popover-head"><strong>Settings</strong><button className="tiny-icon" onClick={()=>setSettings(false)}><X size={16}/></button></div><div className="side-section-label">Developer</div>{nav(developerItems)}<div className="side-section-label">Settings</div>{nav(settingItems)}</div>}
   <button className={`account-switcher ${settings?'selected':''}`} onClick={()=>setSettings(v=>!v)}><span className="account-avatar">ZA</span><span className="account-meta"><strong>Zahr</strong><small>{plan}</small></span><span className="upgrade-label"><Crown size={12}/> Upgrade</span><ChevronRight size={15} className="account-chevron"/></button>
   <form action={signOut}><button className="side-link signout"><LogOut size={16}/><span>Sign out</span></button></form>
  </div>
 </div>;
}
