import { createAdminClient } from '@/lib/supabase/admin';

export async function getUpstreamModel(alias: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from('model_aliases')
    .select('upstream_model, enabled')
    .eq('alias', alias)
    .single();

  if (error || !data?.enabled || !data.upstream_model) {
    throw new Error('MODEL_UNAVAILABLE');
  }

  return data.upstream_model as string;
}

export async function callOpenRouter(body: Record<string, unknown>) {
  let key = (process.env.OPENROUTER_API_KEY || '').trim();

  key = key.replace(/^Bearer\s+/i, '');
  key = key.replace(/^["']|["']$/g, '').trim();

  if (!key) throw new Error('OPENROUTER_NOT_CONFIGURED');

  const baseUrl = (
    process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1'
  ).replace(/\/+$/, '');

  return fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.APP_URL || 'https://zahr-ai.edgeone.dev',
      'X-Title': 'Zahr AI',
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
}
