import { useEffect, useState } from 'react';
import { useSupabase } from './useSupabase';
import { Badge } from '../types';

/**
 * Hook that loads the user's badges and automatically awards new ones
 * based on credit thresholds.
 */
export function useBadges() {
  const { supabase, user } = useSupabase();
  const [badges, setBadges] = useState<Badge[]>([]);

  // Load existing badges for the user
  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data, error } = await supabase
        .from('user_badges')
        .select('badge_id, badges!inner(code, name, description, icon_url)')
        .eq('profile_id', user.id);
      if (!error && data) {
        // data rows contain badge info via inner join
        const mapped = (data as any).map((row: any) => ({
          badge_id: row.badge_id,
          code: row.badges.code,
          name: row.badges.name,
          description: row.badges.description,
          icon_url: row.badges.icon_url,
        }));
        setBadges(mapped);
      }
      // After loading, evaluate thresholds
      evaluateThresholds();
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, supabase]);

  const evaluateThresholds = async () => {
    if (!user) return;
    // Get total approved credits
    const { data: credits, error: creditErr } = await supabase
      .from('credit_transactions')
      .select('amount')
      .eq('profile_id', user.id)
      .eq('status', 'approved');
    if (creditErr) return;
    const total = (credits as any).reduce((sum: number, row: any) => sum + row.amount, 0);
    // Define simple thresholds
    const thresholds: Record<string, number> = {
      GOOD_SAMARITAN: 20,
      HELPING_HAND: 50,
      CAMPUS_HERO: 100,
    };
    for (const [code, needed] of Object.entries(thresholds)) {
      if (total >= needed && !badges.find(b => b.code === code)) {
        // award via edge function
        await supabase.functions.invoke('award_badge', {
          body: JSON.stringify({ profile_id: user.id, badge_code: code }),
        });
        // reload after awarding
        const { data: refreshed } = await supabase
          .from('user_badges')
          .select('badge_id, badges!inner(code, name, description, icon_url)')
          .eq('profile_id', user.id);
        const mapped = (refreshed as any).map((row: any) => ({
          badge_id: row.badge_id,
          code: row.badges.code,
          name: row.badges.name,
          description: row.badges.description,
          icon_url: row.badges.icon_url,
        }));
        setBadges(mapped);
      }
    }
  };

  return { badges, refresh: evaluateThresholds };
}
