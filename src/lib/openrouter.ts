import { createAdminClient } from '@/lib/supabase/admin';

export async function getUpstreamModel(alias: string) {
  const admin = createAdminClient();
  const { data } = await admin.from('model_aliases')
    .select('upstream_model, enabled').eq('alias', alias).single();
  if (!data?.enabled || !data.upstream_model) throw new Error('MODEL_UNAVAILABLE');
  return data.upstream_model as string;
}

export async function callOpenRouter(body: Record<string, unknown>) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error('OPENROUTER_NOT_CONFIGURED');
  return fetch(`${process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1'}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
      'X-Title': 'Zahr AI'
    },
    body: JSON.stringify(body),
    cache: 'no-store'
  });
}
