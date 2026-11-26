// Approve or reject a claim using the caller's JWT.
// All state, credit, return, notification, and audit changes happen atomically in SQL.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Only POST allowed' }, 405);

  const authorization = req.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return json({ error: 'Authentication required' }, 401);

  let payload: { claim_id?: string; action?: 'approve' | 'reject'; reason?: string };
  try {
    payload = await req.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }
  if (!payload.claim_id) return json({ error: 'Missing claim_id' }, 400);

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    { global: { headers: { Authorization: authorization } } },
  );

  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) return json({ error: 'Invalid authenticated identity' }, 401);

  const action = payload.action ?? 'approve';
  const { data, error } = action === 'reject'
    ? await supabase.rpc('reject_claim', { p_claim_id: payload.claim_id, p_reason: payload.reason ?? 'Rejected by admin' })
    : await supabase.rpc('approve_claim', { p_claim_id: payload.claim_id });

  if (error) {
    const status = error.message.includes('admin permission') ? 403 : 400;
    return json({ error: error.message }, status);
  }
  return json({ data });
});
