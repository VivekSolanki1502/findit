import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  HelpCircle,
  Heart,
  LogOut,
  Package,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { useSupabase } from '../hooks/useSupabase';
import { getDemoReports, onDemoReportsChanged, type DemoReport } from '../utils/demoStore';

export default function Dashboard() {
  const { supabase, user, loading, isDemoMode, signOut } = useSupabase();
  const [credits, setCredits] = useState(0);
  const [creditsError, setCreditsError] = useState<string | null>(null);
  const [demoReports, setDemoReports] = useState<DemoReport[]>([]);

  useEffect(() => {
    if (!user) return;
    if (isDemoMode) {
      const updateReports = () => {
        try {
          setDemoReports(getDemoReports());
          setCreditsError(null);
        } catch (error) {
          setCreditsError(error instanceof Error ? error.message : 'Could not load local demo reports.');
        }
      };
      updateReports();
      return onDemoReportsChanged(updateReports);
    }

    let active = true;
    const fetchCredits = async () => {
      const { data, error } = await supabase
        .from('credit_transactions')
        .select('amount')
        .eq('profile_id', user.id)
        .eq('status', 'approved');
      if (!active) return;
      if (error) setCreditsError(error.message);
      else setCredits((data ?? []).reduce((total, row) => total + Number(row.amount), 0));
    };
    void fetchCredits();
    return () => { active = false; };
  }, [user, supabase, isDemoMode]);

  if (loading) return <div className="app-loading"><span className="loading-mark"><Search size={20} /></span><p>Getting things ready…</p></div>;
  if (!user) {
    return <main className="dashboard-guest"><span className="brand-mark"><Search size={19} /></span><p className="eyebrow">YOUR CAMPUS COMMUNITY</p><h1>Good to have you here.</h1><p>Log in to report an item, find a match, and keep track of the good you do.</p><Link className="button button-dark" to="/login">Log in to FINDIT <ArrowRight size={16} /></Link><Link className="guest-back" to="/">Back to home</Link></main>;
  }

  const firstName = user.user_metadata?.full_name?.split(' ')[0] || user.email?.split('@')[0] || 'there';

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) setCreditsError(error.message);
  };

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link to="/" className="brand"><span className="brand-mark"><Search size={19} strokeWidth={2.8} /></span><span>findit<span className="brand-period">.</span></span></Link>
        <nav className="dashboard-nav"><Link className="dashboard-nav-active" to="/dashboard">Overview</Link><Link to="/feed">Browse campus</Link><Link to="/leaderboard">Leaderboard</Link><Link to="/report/lost">Report an item</Link><a href="#your-impact">Your impact</a></nav>
        <div className="dashboard-user"><span className="user-avatar">{firstName.charAt(0).toUpperCase()}</span><span className="user-name">{firstName}{isDemoMode && <small className="demo-user-label">DEMO</small>}</span><button className="icon-button" aria-label="Sign out" onClick={handleSignOut}><LogOut size={17} /></button></div>
      </header>

      <div className="dashboard-content">
        <div className="dashboard-welcome">
          <div><p className="eyebrow"><span className="live-dot" /> YOUR FINDIT SPACE</p><h1>Hey, {firstName}<span className="welcome-wave">.</span></h1><p className="dashboard-subtitle">Let’s make something good happen today.</p></div>
          <div className="welcome-spark"><Sparkles size={25} /><span>Every little<br />thing helps.</span></div>
        </div>
        {isDemoMode && <p className="demo-dashboard-note"><strong>Local demo</strong> Reports are saved in this browser only. Connect Supabase to share reports with your campus.</p>}
        {creditsError && <p className="notice-error" role="alert">Couldn’t load your credits: {creditsError}</p>}

        <section className="dashboard-actions" aria-label="Quick actions">
          <Link to="/report/lost" className="action-card action-lost"><span className="action-icon"><Search size={20} /></span><span className="action-copy"><small>LOOKING FOR SOMETHING?</small><strong>Report a lost item</strong><span>Let the community help you find it.</span></span><span className="action-arrow"><ArrowUpRight size={18} /></span></Link>
          <Link to="/report/found" className="action-card action-found"><span className="action-icon"><Heart size={20} /></span><span className="action-copy"><small>FOUND SOMETHING?</small><strong>Help it find its way home</strong><span>Be someone’s favorite person today.</span></span><span className="action-arrow"><ArrowUpRight size={18} /></span></Link>
        </section>
        <nav className="dashboard-mobile-nav" aria-label="Mobile navigation">
          <Link to="/feed">Browse campus</Link>
          <Link to="/leaderboard">Leaderboard</Link>
        </nav>

        <section className="dashboard-lower" id="your-impact">
          <div className="activity-panel">
            <div className="panel-heading"><div><p className="eyebrow">YOUR CAMPUS FEED</p><h2>Recent activity</h2></div></div>
            {demoReports.length ? (
              <div className="activity-list">
                {demoReports.slice(0, 5).map((report) => (
                  <article className="activity-item" key={report.id}>
                    <span className={`activity-kind ${report.kind}`}><Package size={17} /></span>
                    <div><strong>{report.name}</strong><p>{report.kind === 'lost' ? 'Lost' : 'Found'} · {report.category} · {report.location}</p></div>
                    <time dateTime={report.createdAt}>{new Date(report.createdAt).toLocaleDateString()}</time>
                  </article>
                ))}
                {isDemoMode && <p className="demo-storage-note">Demo reports are saved only in this browser.</p>}
              </div>
            ) : (
              <div className="empty-activity"><span className="empty-icon"><Package size={23} /></span><h3>Your story starts here.</h3><p>When you report something or a possible match appears, you’ll find it here.</p><Link to="/report/lost" className="inline-link">Make your first report <ArrowRight size={15} /></Link></div>
            )}
          </div>
          <aside className="impact-column">
            <article className="credits-card">
              <div className="credits-top"><span className="credits-icon"><Award size={18} /></span><span>YOUR GOOD DEEDS</span><HelpCircle size={16} className="credits-help" /></div>
              <strong className="credits-number">{credits}</strong><span className="credits-label">community credits</span>
              <div className="credits-divider" /><p>Small acts make a big difference. Thanks for being part of it.</p><a href="#how-credits-work" className="credits-link">How credits work <ArrowRight size={14} /></a>
            </article>
            <article className="kindness-card" id="how-credits-work"><span className="kindness-card-icon"><Heart size={17} fill="currentColor" /></span><p>THE GOOD STUFF</p><h3>It feels good to do good.</h3><span>Every returned item makes campus feel a little more like home.</span><Link to="/" aria-label="Learn more about FINDIT"><Plus size={18} /></Link></article>
          </aside>
        </section>
        <footer className="dashboard-footer"><span>FINDIT · A little kindness goes a long way.</span><Link to="/"><ArrowRight size={14} /> About FINDIT</Link></footer>
      </div>
    </main>
  );
}
