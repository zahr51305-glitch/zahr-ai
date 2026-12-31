import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { publicModelName } from '@/lib/models';
export async function GET() {
 const admin=createAdminClient();const {data}=await admin.from('model_aliases').select('alias').eq('enabled',true);
 return NextResponse.json({object:'list',data:(data||[]).map(x=>({id:x.alias,object:'model',created:0,owned_by:'zahr-ai',name:publicModelName(x.alias)}))});
}
