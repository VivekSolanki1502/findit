import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Heart, Lock, Mail, Search, Sparkles } from 'lucide-react';
import { useSupabase } from '../hooks/useSupabase';

export default function Login() {
  const { supabase, isDemoMode, signInDemo } = useSupabase();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (isDemoMode) {
      setError('Use the demo access button below. No email or password is needed in local demo mode.');
      return;
    }
    setSubmitting(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setSubmitting(false);
    if (signInError) setError(signInError.message);
    else navigate('/dashboard');
  };

  return (
    <main className="login-page">
      <section className="login-story">
        <Link to="/" className="brand login-brand"><span className="brand-mark"><Search size={19} strokeWidth={2.8} /></span><span>findit<span className="brand-period">.</span></span></Link>
        <div className="login-story-content">
          <span className="login-story-icon"><Heart size={20} /></span>
          <p className="eyebrow">A COMMUNITY THAT CARES</p>
          <h1>Little things<br />bring us <span className="serif-word">together.</span></h1>
          <p className="login-story-lede">A lost notebook. A found key. A stranger who took a moment to help. That’s what FINDIT is all about.</p>
          <div className="login-quote"><span>“</span><p>The kindest thing you can do<br />is make someone feel less lost.</p><Sparkles size={17} /></div>
        </div>
        <div className="login-story-footer"><span>LOST SOMETHING? FOUND SOMETHING?</span><strong>Make it matter.</strong></div>
        <div className="login-decoration login-deco-one">✳</div><div className="login-decoration login-deco-two">✳</div>
      </section>
      <section className="login-form-side">
        <Link to="/" className="back-home"><ArrowLeft size={15} /> Back to home</Link>
        <div className="login-form-wrap">
          <span className="login-form-mark"><Search size={20} /></span>
          <p className="eyebrow">WELCOME BACK</p>
          <h2>{isDemoMode ? 'Take a look around.' : 'Good to see you.'}</h2>
          <p className="login-form-intro">{isDemoMode ? 'Supabase is not connected, so you can explore using a local demo account.' : 'Sign in and let’s get something good going.'}</p>
          {isDemoMode && (
            <div className="demo-notice" role="status">
              <strong>Demo mode</strong>
              <span>No email or password needed. Demo reports stay in this browser and are not shared.</span>
            </div>
          )}
          {error && <div className="login-error" role="alert">{error}</div>}
          {isDemoMode ? (
            <button type="button" className="button button-dark login-submit" onClick={() => { signInDemo(); navigate('/dashboard'); }}>
              Continue as demo student <ArrowRight size={17} />
            </button>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="login-form">
                <label htmlFor="email">Campus email</label>
                <div className="input-wrap"><Mail size={17} /><input id="email" type="email" autoComplete="email" placeholder="you@campus.edu" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
                <label htmlFor="password">Password</label>
                <div className="input-wrap"><Lock size={17} /><input id="password" type="password" autoComplete="current-password" placeholder="Enter your password" required value={password} onChange={(event) => setPassword(event.target.value)} /></div>
                <button type="submit" className="button button-dark login-submit" disabled={submitting}>{submitting ? 'Signing you in…' : 'Sign in'} <ArrowRight size={17} /></button>
              </form>
              <p className="login-signup">New to FINDIT? <span>Ask your campus admin to get started.</span></p>
            </>
          )}
          <div className="login-privacy"><span><Heart size={14} /></span>Your campus community, here for you.</div>
        </div>
      </section>
    </main>
  );
}
