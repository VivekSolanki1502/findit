// Approve a claimed ownership and award credits
// This Edge Function runs with service_role privileges.
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL ?? '',
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
);

export async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response('Only POST allowed', { status: 405 });
  }
  const { claim_id } = await req.json();
  if (!claim_id) return new Response('Missing claim_id', { status: 400 });

  // 1️⃣ Fetch the claim + associated match
  const { data: claim, error: claimErr } = await supabase
    .from('item_claims')
    .select('claim_id, match_id, claimer_profile_id, state')
    .eq('claim_id', claim_id)
    .single();
  if (claimErr || !claim) {
    return new Response(`Claim not found: ${claimErr?.message}`, { status: 404 });
  }
  if (claim.state !== 'requested') {
    return new Response('Claim not in a requestable state', { status: 400 });
  }

  // 2️⃣ Update claim to verified
  const { error: updErr } = await supabase
    .from('item_claims')
    .update({ state: 'verified' })
    .eq('claim_id', claim_id);
  if (updErr) return new Response(`Failed to update claim: ${updErr.message}`, { status: 500 });

  // 3️⃣ Insert credit transaction for the claimer (use reward rule or fallback)
  const { data: rule, error: ruleErr } = await supabase
    .from('reward_rules')
    .select('points')
    .eq('action', 'REWARD_HELP_VERIFY')
    .single();
  const points = ruleErr || !rule ? 10 : rule.points;
  const { error: creditErr } = await supabase.from('credit_transactions').insert({
    profile_id: claim.claimer_profile_id,
    amount: points,
    type: 'reward',
    reference_id: claim_id,
    status: 'approved', // admin-approved instantly for demo
  });
  if (creditErr) return new Response(`Credit insert error: ${creditErr.message}`, { status: 500 });

  return new Response(JSON.stringify({ message: 'Claim approved and credits awarded', points }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
