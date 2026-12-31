'use server';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

function getAuthConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && key && !url.includes('YOUR_PROJECT') && !key.includes('YOUR_SUPABASE'));
}

export async function signIn(formData: FormData) {
  if (!getAuthConfig()) redirect('/login?error=config');
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');
  if (!email || !password) redirect('/login?error=invalid');

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect('/login?error=invalid');
  redirect('/app');
}

export async function signUp(formData: FormData) {
  if (!getAuthConfig()) redirect('/register?error=config');

  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');
  const confirm = String(formData.get('confirm') || '');

  if (!email || password.length < 8 || password !== confirm) {
    redirect('/register?error=weak');
  }

  const appUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${appUrl}/auth/callback` },
  });

  if (error) {
    console.error('[ZAHR_AUTH_SIGNUP]', error.message, error.code);
    redirect('/register?error=' + encodeURIComponent(error.message));
  }

  redirect('/login?check_email=1');
}
