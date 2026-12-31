import {requireUser} from '@/lib/auth';import {AppShell} from '@/components/app-shell';import {notFound} from 'next/navigation';
const content:Record<string,{title:string;body:string}>={
 search:{title:'Search Chats',body:'Pencarian riwayat percakapan tersedia pada daftar chat.'},
 images:{title:'Images',body:'Kuota Free: 3 gambar per hari. Integrasi provider gambar perlu dikonfigurasi sebelum fitur generasi diaktifkan.'},
 library:{title:'Library',body:'Ruang file pribadi. Upload dan metadata tersimpan pada Supabase Storage setelah bucket dibuat.'},
 skills:{title:'Skills',body:'Katalog workflow AI. Skill dapat ditambahkan oleh pengelola.'},
 models:{title:'Explore Models',body:'Zahr Mini, Zahr Extra, Zahr Pro, Zahr Water, Zahr Helium, Zahr Luminar, Zahr Pentagon. Alias aktif bergantung pada mapping dan kuota upstream.'},
 docs:{title:'API Documentation',body:'Gunakan Bearer API key sk-zahr-*. Endpoint: GET /v1/models, POST /v1/chat/completions, GET /v1/me, GET /v1/usage, GET /v1/health.'},
 personalization:{title:'Personalization',body:'Preferensi dan instruksi khusus akun.'},
 personality:{title:'Personality',body:'Atur gaya respons Zahr AI.'},
 memory:{title:'Memory',body:'Memori percakapan per pengguna. Pengelolaan dan retensi dapat dikonfigurasi melalui database.'},
 privacy:{title:'Privacy & Security',body:'Kelola keamanan akun, API key, dan data.'},
 notifications:{title:'Notifications',body:'Pengaturan notifikasi akun.'},
 policies:{title:'Policies',body:'Terms of Service dan Privacy Policy harus ditinjau dan disesuaikan sebelum layanan dipublikasikan.'},
 help:{title:'Help Center',body:'Hubungi administrator Zahr AI untuk bantuan.'}
};
export default async function Section({params}:{params:Promise<{section:string}>}){const {user}=await requireUser();const {section}=await params;const item=content[section];if(!item)notFound();return <AppShell active={`/app/${section}`} title={item.title}><div className="content stack"><h1 className="title">{item.title}</h1><div className="card"><p>{item.body}</p></div><p className="muted">Signed in as {user.email}</p></div></AppShell>}
