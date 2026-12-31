import Link from 'next/link';
import { MessageSquare, Search, Image, Library, Sparkles, Cpu, KeyRound, BookOpen, User, SlidersHorizontal, Brain, Shield, Bell, FileText, CircleHelp, LogOut, Settings, LayoutDashboard } from 'lucide-react';
import { signOut } from '@/app/app/actions';

const sections = [
  {label:'Workspace',items:[['New Chat','/app',MessageSquare],['Search Chats','/app/search',Search],['Images','/app/images',Image],['Library','/app/library',Library],['Skills','/app/skills',Sparkles],['Explore Models','/app/models',Cpu]]},
  {label:'Developer',items:[['API Keys','/app/api-keys',KeyRound],['API Documentation','/app/docs',BookOpen]]},
  {label:'Settings',items:[['Account','/app/account',User],['Personalization','/app/personalization',SlidersHorizontal],['Personality','/app/personality',Settings],['Memory','/app/memory',Brain],['Privacy & Security','/app/privacy',Shield],['Notifications','/app/notifications',Bell],['Policies','/app/policies',FileText],['Help Center','/app/help',CircleHelp]]}
] as const;
export function Sidebar({active}:{active:string}) {
 return <aside className="sidebar"><Link className="brand" href="/app">Zahr AI</Link>
 {sections.map(s=><div className="navgroup" key={s.label}><div className="navlabel">{s.label}</div>{s.items.map(([name,href,Icon])=><Link key={href} className={`navlink ${active===href?'active':''}`} href={href}><Icon size={17}/>{name}</Link>)}</div>)}
 <div className="sidebottom navgroup"><Link className="navlink" href="/app/admin"><LayoutDashboard size={17}/>Founder Panel</Link><form action={signOut}><button className="navbutton"><LogOut size={17}/>Sign Out</button></form></div></aside>;
}
