import { Sidebar } from './sidebar';
export function AppShell({children,active,title='Zahr AI'}:{children:React.ReactNode;active:string;title?:string}) {
 return <div className="shell"><Sidebar active={active}/><main className="main"><header className="topbar"><strong>{title}</strong><span className="muted" style={{fontSize:12}}>Zahr AI Workspace</span></header>{children}</main></div>;
}
