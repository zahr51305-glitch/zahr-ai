import { signIn, signUp } from './actions';
export default async function Login({ searchParams }: {searchParams: Promise<Record<string,string|undefined>>}) {
  const q = await searchParams;
  return <main className="auth card stack">
    <div><div className="brand" style={{padding:0}}>Zahr AI</div><p className="muted">Masuk atau buat akun Zahr AI.</p></div>
    {q.error && <p className="danger">Tidak dapat memproses login/registrasi. Periksa email dan password.</p>}
    {q.check_email && <p>Periksa email untuk konfirmasi akun sebelum masuk.</p>}
    <form action={signIn} className="stack"><h3>Masuk</h3><input className="field" name="email" type="email" placeholder="Email" required/><input className="field" name="password" type="password" placeholder="Password" required/><button className="btn primary">Masuk</button></form>
    <hr style={{border:0,borderTop:'1px solid #eee',width:'100%'}}/>
    <form action={signUp} className="stack"><h3>Buat akun</h3><input className="field" name="email" type="email" placeholder="Email" required/><input className="field" name="password" type="password" minLength={8} placeholder="Password (min. 8 karakter)" required/><button className="btn">Daftar</button></form>
  </main>;
}
