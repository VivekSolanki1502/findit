import { useEffect, useState } from 'react';
import { useSupabase } from './useSupabase';
import type { Badge } from '../types';

/* Badges are award-only through backend actions; the frontend cannot grant them. */
export function useBadges() {
  const { supabase, user } = useSupabase();
  const [badges, setBadges] = useState<Badge[]>([]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('user_badges')
        .select('badge_id, badges!inner(code, name, description, icon_url)')
        .eq('profile_id', user.id);
      if (!active || error || !data) return;
      setBadges((data as unknown as Array<{ badge_id: string; badges: Omit<Badge, 'badge_id'> }>).map((row) => ({
        badge_id: row.badge_id,
        code: row.badges.code,
        name: row.badges.name,
        description: row.badges.description,
        icon_url: row.badges.icon_url,
      })));
    };
    void load();
    return () => { active = false; };
  }, [user, supabase]);

  return { badges, refresh: () => setBadges((current) => [...current]) };
}
