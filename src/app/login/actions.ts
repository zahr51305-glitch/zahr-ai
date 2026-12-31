'use server';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function signIn(formData: FormData) {
  const supabase = await createClient();
  const email = String(formData.get('email') || '');
  const password = String(formData.get('password') || '');
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect('/login?error=invalid');
  redirect('/app');
}
export async function signUp(formData: FormData) {
  const supabase = await createClient();
  const email = String(formData.get('email') || '');
  const password = String(formData.get('password') || '');
  if (password.length < 8) redirect('/login?error=weak');
  const { error } = await supabase.auth.signUp({
    email, password,
    options: { emailRedirectTo: `${process.env.APP_URL || 'http://localhost:3000'}/auth/callback` }
  });
  if (error) redirect('/login?error=signup');
  redirect('/login?check_email=1');
}
