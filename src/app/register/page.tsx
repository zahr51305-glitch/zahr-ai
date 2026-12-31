import Link from 'next/link';
import { signUp } from '@/app/login/actions';
import { ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';

const messages: Record<string, string> = {
  weak: 'Password minimal 8 karakter dan harus sama dengan konfirmasi password.',
  signup: 'Pendaftaran gagal. Email mungkin sudah digunakan atau konfigurasi email Supabase belum benar.',
  config: 'Layanan pendaftaran belum dikonfigurasi dengan benar. Hubungi administrator.',
};

export default async function Register({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const error = q.error ? (messages[q.error] || 'Tidak dapat membuat akun. Silakan coba lagi.') : null;
  return (
    <main className="auth-page">
      <div className="auth-top"><Link href="/" className="auth-brand"><span className="brand-mark"><Sparkles size={18}/></span><span>Zahr <b>AI</b></span></Link><span className="auth-top-note">Your AI workspace</span></div>
      <section className="auth-layout">
        <div className="auth-story"><div className="eyebrow"><span className="eyebrow-dot"/> START SOMETHING NEW</div><h1>Tempat untuk <span>berkembang lebih jauh.</span></h1><p>Buat akun dan mulai gunakan workspace AI Zahr untuk ide, pekerjaan, dan proyek kamu.</p><div className="auth-points"><div><span className="point-icon"><Sparkles size={17}/></span><span><b>Mulai dengan paket Free</b><small>Jelajahi workspace tanpa biaya.</small></span></div><div><span className="point-icon"><ShieldCheck size={17}/></span><span><b>Kontrol tetap di tanganmu</b><small>Kelola akun dan API key sendiri.</small></span></div></div><div className="auth-orbit orbit-one"/><div className="auth-orbit orbit-two"/><div className="auth-glow"/></div>
        <div className="auth-card-wrap"><div className="auth-card"><div className="auth-card-heading"><div className="auth-card-icon"><Sparkles size={19}/></div><div><h2>Buat akun baru</h2><p>Hanya perlu email dan password.</p></div></div>
          {error && <div className="auth-alert" role="alert">{error}</div>}
          <form action={signUp} className="auth-form"><label htmlFor="email">Email</label><input id="email" className="auth-input" name="email" type="email" placeholder="nama@email.com" autoComplete="email" required/><label htmlFor="password">Password</label><input id="password" className="auth-input" name="password" type="password" placeholder="Minimal 8 karakter" minLength={8} autoComplete="new-password" required/><label htmlFor="confirm">Konfirmasi password</label><input id="confirm" className="auth-input" name="confirm" type="password" placeholder="Ulangi password" minLength={8} autoComplete="new-password" required/><button className="auth-submit" type="submit">Buat akun <ArrowRight size={17}/></button></form>
          <div className="auth-divider"><span>Sudah punya akun?</span></div><Link className="auth-secondary" href="/login">Kembali ke login <ArrowRight size={16}/></Link>
        </div><p className="auth-legal">Dengan mendaftar, kamu menyetujui <Link href="/app/policies">Ketentuan Layanan</Link> dan <Link href="/app/policies">Kebijakan Privasi</Link>.</p></div>
      </section><footer className="auth-footer"><span>© {new Date().getFullYear()} Zahr AI</span><span>Built for curious minds.</span></footer>
    </main>
  );
}
