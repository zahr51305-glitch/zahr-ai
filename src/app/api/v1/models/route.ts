import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { publicModelName } from '@/lib/models';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const admin = createAdminClient();

    const { data, error } = await admin
      .from('model_aliases')
      .select('alias, upstream_model, enabled')
      .eq('enabled', true);

    if (error) {
      console.error('[ZAHR_MODELS_QUERY]', error);
      return NextResponse.json(
        { error: 'Database model query failed', code: error.code, details: error.message },
        { status: 500 }
      );
    }

    const models = (data ?? [])
      .filter((model) => model.upstream_model)
      .map((model) => ({
        id: model.alias,
        object: 'model',
        created: 0,
        owned_by: 'zahr-ai',
        name: publicModelName(model.alias),
      }));

    return NextResponse.json(
      { object: 'list', data: models },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    );
  } catch (error) {
    console.error('[ZAHR_MODELS_ROUTE]', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown server error' },
      { status: 500 }
    );
  }
}
