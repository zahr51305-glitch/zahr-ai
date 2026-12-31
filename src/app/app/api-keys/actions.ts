'use server';
import { createClient } from '@/lib/supabase/server';
import { createApiKey,hashApiKey } from '@/lib/crypto';
import { revalidatePath } from 'next/cache';
export async function createKey(formData:FormData) {
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)throw new Error('Unauthorized');
 const token=createApiKey();const name=String(formData.get('name')||'My API key').slice(0,60);
 const {error}=await supabase.from('api_keys').insert({user_id:user.id,name,key_hash:hashApiKey(token),prefix:token.slice(0,16)});
 if(error)throw new Error(error.message);
 // One-time plaintext is returned through a redirect-free server action response in production UI.
 return token;
}
