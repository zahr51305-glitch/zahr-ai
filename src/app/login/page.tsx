import Link from 'next/link';
import { signIn } from './actions';
import { ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';

const messages: Record<string, string> = {
  invalid: 'Email atau password tidak cocok. Periksa kembali lalu coba lagi.',
  config: 'Layanan login belum dikonfigurasi dengan benar. Hubungi administrator.',
  callback: 'Verifikasi akun gagal. Coba minta tautan konfirmasi baru.',
  expired: 'Sesi atau tautan verifikasi sudah kedaluwarsa. Silakan coba lagi.',
};

export default async function Login({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const error = q.error ? (messages[q.error] || 'Tidak dapat masuk. Silakan coba lagi.') : null;
  return (
    <main className="auth-page">
      <div className="auth-top"><Link href="/" className="auth-brand"><span className="brand-mark"><Sparkles size={18}/></span><span>Zahr <b>AI</b></span></Link><span className="auth-top-note">Your AI workspace</span></div>
      <section className="auth-layout">
        <div className="auth-story">
          <div className="eyebrow"><span className="eyebrow-dot"/> WORKSPACE INTELLIGENCE</div>
          <h1>Ide besar dimulai dari <span>satu percakapan.</span></h1>
          <p>Ruang kerja AI untuk berpikir, membuat, dan membangun sesuatu yang berarti.</p>
          <div className="auth-points"><div><span className="point-icon"><Sparkles size={17}/></span><span><b>Satu ruang untuk ide kamu</b><small>Chat, tools, dan model dalam satu tempat.</small></span></div><div><span className="point-icon"><ShieldCheck size={17}/></span><span><b>Akun dan API milikmu</b><small>Kelola akses dari satu workspace.</small></span></div></div>
          <div className="auth-orbit orbit-one"/><div className="auth-orbit orbit-two"/><div className="auth-glow"/>
        </div>
        <div className="auth-card-wrap">
          <div className="auth-card">
            <div className="auth-card-heading"><div className="auth-card-icon"><Sparkles size={19}/></div><div><h2>Selamat datang kembali</h2><p>Masuk ke workspace Zahr AI kamu.</p></div></div>
            {error && <div className="auth-alert" role="alert">{error}</div>}
            {q.check_email && <div className="auth-success" role="status">Akun berhasil dibuat. Periksa inbox email untuk mengonfirmasi akun sebelum masuk.</div>}
            <form action={signIn} className="auth-form">
              <label htmlFor="email">Email</label><input id="email" className="auth-input" name="email" type="email" placeholder="nama@email.com" autoComplete="email" required/>
              <div className="auth-label-row"><label htmlFor="password">Password</label><span>Minimal 8 karakter</span></div><input id="password" className="auth-input" name="password" type="password" placeholder="Masukkan password" autoComplete="current-password" required/>
              <button className="auth-submit" type="submit">Masuk <ArrowRight size={17}/></button>
            </form>
            <div className="auth-divider"><span>Belum punya akun?</span></div>
            <Link className="auth-secondary" href="/register">Buat akun Zahr AI <ArrowRight size={16}/></Link>
          </div>
          <p className="auth-legal">Dengan masuk, kamu menyetujui <Link href="/app/policies">Ketentuan Layanan</Link> dan <Link href="/app/policies">Kebijakan Privasi</Link>.</p>
        </div>
      </section>
      <footer className="auth-footer"><span>© {new Date().getFullYear()} Zahr AI</span><span>Built for curious minds.</span></footer>
    </main>
  );
}
