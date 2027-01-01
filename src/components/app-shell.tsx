'use client';
import { useState } from 'react';
import { Sidebar } from './sidebar';
import { Menu, PanelLeftClose } from 'lucide-react';
export function AppShell({children,active,title='Zahr AI'}:{children:React.ReactNode;active:string;title?:string}) {
 const [open,setOpen]=useState(true);
 return <div className={`workspace ${open?'':'workspace-collapsed'}`}>
  <aside className={`workspace-sidebar ${open?'is-open':'is-closed'}`}><Sidebar active={active} onNavigate={()=>{if(window.innerWidth<=760)setOpen(false);}}/></aside>
  <main className="workspace-main">
   <header className="topbar"><div className="topbar-left"><button className="icon-button menu-toggle" aria-label="Buka atau tutup menu" onClick={()=>setOpen(v=>!v)}>{open?<PanelLeftClose size={19}/>:<Menu size={20}/>}</button><strong>{title}</strong></div><span className="topbar-note">Your space to think</span></header>
   <div className="workspace-scroll">{children}</div>
  </main>
  {open&&<button className="sidebar-backdrop" aria-label="Tutup menu" onClick={()=>setOpen(false)}/>}
 </div>;
}
