import { useEffect, useState } from 'react';
import { ArrowLeft, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSupabase } from '../hooks/useSupabase';

export default function Leaderboard() {
  const { supabase, isDemoMode, loading } = useSupabase();
  const [rows, setRows] = useState<Array<{ profile_id: string; display_name: string; credits: number }>>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isDemoMode) return;
    let active = true;
    const load = async () => {
      const { data, error: queryError } = await supabase
        .from('profiles')
        .select('profile_id, display_name, credits')
        .gt('credits', 0)
        .order('credits', { ascending: false })
        .limit(50);
      if (!active) return;
      if (queryError) setError(queryError.message);
      else setRows((data ?? []) as Array<{ profile_id: string; display_name: string; credits: number }>);
    };
    void load();
    return () => { active = false; };
  }, [isDemoMode, supabase]);

  return (
    <main className="campus-page">
      <header className="campus-header">
        <Link to="/dashboard" className="brand"><span className="brand-mark">F</span><span>findit<span className="brand-period">.</span></span></Link>
        <Link to="/dashboard" className="report-back"><ArrowLeft size={15} /> Back to overview</Link>
      </header>
      <section className="campus-content">
        <p className="eyebrow">CAMPUS RECOGNITION</p>
        <h1 className="leaderboard-title">Community leaderboard</h1>
        {loading ? <p>Loading…</p> : isDemoMode ? (
          <p className="campus-empty-inline">No demo leaderboard data is shown. Live credits appear only after Supabase is connected.</p>
        ) : error ? <p className="notice-error" role="alert">{error}</p> : rows.length ? (
          <div className="leaderboard-list">
            {rows.map((row, index) => (
              <article key={row.profile_id}>
                <span className="leaderboard-rank">{index + 1}</span>
                <Award size={18} />
                <strong>{row.display_name}</strong>
                <b>{row.credits} credits</b>
              </article>
            ))}
          </div>
        ) : <p className="campus-empty-inline">No verified contribution credits yet.</p>}
      </section>
    </main>
  );
}
