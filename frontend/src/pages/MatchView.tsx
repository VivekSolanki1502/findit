import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, ShieldAlert } from 'lucide-react';
import { useSupabase } from '../hooks/useSupabase';

export default function MatchView() {
  const { matchId } = useParams();
  const { supabase, user, isDemoMode } = useSupabase();
  const [match, setMatch] = useState<any>(null);
  const [claim, setClaim] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      setLoading(false);
      return;
    }
    if (!matchId || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    let active = true;
    const load = async () => {
      const { data, error: matchError } = await supabase
        .from('matches')
        .select('*, lost_items(*), found_items(*)')
        .eq('match_id', matchId)
        .maybeSingle();
      if (!active) return;
      if (matchError) setError(matchError.message);
      else setMatch(data);
      const { data: claims } = await supabase
        .from('item_claims')
        .select('*')
        .eq('match_id', matchId)
        .maybeSingle();
      if (active) setClaim(claims);
      if (active) setLoading(false);
    };
    void load();
    return () => { active = false; };
  }, [matchId, supabase, user, isDemoMode]);

  const submitClaim = async () => {
    if (!matchId || !user) return;
    setSubmitting(true);
    setError(null);
    if (isDemoMode) {
      setClaim({ state: 'demo-preview', requested_at: new Date().toISOString() });
      setSubmitting(false);
      return;
    }
    const { data, error: claimError } = await supabase
      .from('item_claims')
      .insert({ match_id: matchId, claimer_profile_id: user.id, state: 'requested' })
      .select()
      .single();
    setSubmitting(false);
    if (claimError) setError(claimError.message);
    else setClaim(data);
  };

  return (
    <main className="match-page">
      <header className="campus-header"><Link to="/feed" className="brand"><span className="brand-mark">F</span><span>findit<span className="brand-period">.</span></span></Link><Link to="/feed" className="report-back"><ArrowLeft size={15} /> Back to campus feed</Link></header>
      <section className="match-wrap">
        <p className="eyebrow">POSSIBLE MATCH</p>
        <h1>Review the details</h1>
        {isDemoMode && <div className="demo-notice"><strong>Demo preview</strong><span>Match records and claims are not shared or processed in local demo mode.</span></div>}
        {error && <p className="notice-error" role="alert">{error}</p>}
        {loading ? <p className="app-loading">Loading match details…</p> : match ? (
          <div className="match-detail-card">
            <div className="match-score"><strong>{match.score}%</strong><span>possible match</span></div>
            <div><h2>{match.lost_items?.name ?? 'Lost item'} ↔ {match.found_items?.name ?? 'Found item'}</h2><p>{match.explanation}</p></div>
          </div>
        ) : <div className="match-detail-card"><div><h2>Match {matchId}</h2><p>Match details and photos load from the authenticated campus database.</p></div></div>}
        <div className="match-warning"><ShieldAlert size={18} /><p><strong>A match is only a suggestion, not proof of ownership.</strong> Keep a unique detail private and let an admin verify it before a return.</p></div>
        {claim ? (
          <div className="claim-status"><span>Claim status</span><strong>{claim.state}</strong></div>
        ) : (
          <button type="button" className="button button-dark" onClick={submitClaim} disabled={submitting || !user}>{submitting ? 'Submitting…' : 'Submit ownership claim'}</button>
        )}
      </section>
    </main>
  );
}
