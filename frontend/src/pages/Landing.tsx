import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronRight,
  HelpCircle,
  Heart,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';

const steps = [
  {
    number: '01',
    title: 'Tell us what’s missing',
    body: 'Add a few details about your lost item. The more you share, the better the match.',
    icon: Search,
    tone: 'lavender',
  },
  {
    number: '02',
    title: 'Find your match',
    body: 'FINDIT compares reports across campus and brings likely matches to the surface.',
    icon: Sparkles,
    tone: 'mint',
  },
  {
    number: '03',
    title: 'Make it back home',
    body: 'Verify the details, connect safely, and celebrate the person who helped.',
    icon: Heart,
    tone: 'peach',
  },
];

export default function Landing() {
  return (
    <main className="landing-page">
      <header className="site-header">
        <Link to="/" className="brand" aria-label="FINDIT home">
          <span className="brand-mark"><Search size={19} strokeWidth={2.8} /></span>
          <span>findit<span className="brand-period">.</span></span>
        </Link>
        <nav className="header-links" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#community">Our community</a>
        </nav>
        <div className="header-actions">
          <Link to="/login" className="text-link">Log in</Link>
          <Link to="/login" className="button button-dark button-small">Get started <ArrowRight size={15} /></Link>
        </div>
        <Link to="/login" aria-label="Get started" className="mobile-menu"><ArrowRight size={19} /></Link>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot" /> YOUR CAMPUS, CONNECTED</div>
          <h1>Lost something?<br />Let’s bring it <span className="serif-word">back.</span></h1>
          <p className="hero-lede">A little kindness can go a long way. Find what you’ve lost, return what you’ve found, and make campus feel a little more like home.</p>
          <div className="hero-actions">
            <Link to="/login" className="button button-dark">I lost something <ArrowUpRight size={17} /></Link>
            <Link to="/login" className="button button-light">I found something <ArrowDownRight size={17} /></Link>
          </div>
          <div className="social-proof">
            <div className="avatar-stack" aria-hidden="true">
              <span className="avatar avatar-one">A</span><span className="avatar avatar-two">J</span><span className="avatar avatar-three">M</span><span className="avatar avatar-four">S</span>
            </div>
            <p><strong>A kinder campus starts here.</strong><br /><span>Every good deed finds its way around.</span></p>
          </div>
        </div>
        <div className="hero-art" aria-label="Illustration of a found campus item">
          <div className="art-sun" />
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-card card-back"><span className="mini-icon"><MapPin size={16} /></span><span>Last seen around<br /><strong>the library</strong></span></div>
          <div className="art-phone">
            <div className="phone-top"><span>9:41</span><span className="phone-signal">● ● ●</span></div>
            <div className="phone-app-mark"><Search size={17} /></div>
            <p className="phone-kicker">GOOD NEWS</p>
            <h2>It might be<br />your notebook!</h2>
            <div className="notebook-art">
              <div className="notebook-ring" />
              <div className="notebook-lines"><i /><i /><i /></div>
              <Sparkles className="notebook-spark" size={18} />
            </div>
            <div className="match-row"><span className="match-check"><Check size={12} /></span><span><b>92% match</b><small>Found near North Hall</small></span><ChevronRight size={17} /></div>
          </div>
          <div className="art-card card-front"><span className="found-check"><Check size={14} /></span><span><strong>One less thing</strong><br />to worry about.</span><Heart size={16} className="card-heart" /></div>
          <div className="art-sticker"><Sparkles size={17} /><span>Good things<br />come around</span></div>
          <div className="art-squiggle" aria-hidden="true">〰</div>
        </div>
        <a className="scroll-cue" href="#how-it-works"><span>SCROLL TO EXPLORE</span><div><ArrowDownRight size={15} /></div></a>
      </section>

      <section className="community-strip" id="community">
        <div className="strip-label"><span className="strip-heart"><Heart size={14} fill="currentColor" /></span> SMALL ACTS. BIG FEELING.</div>
        <p>Because the best campus is one where <strong>we look out for each other.</strong></p>
        <div className="strip-note"><span className="strip-line" /> MADE FOR YOUR CAMPUS</div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="section-heading">
          <div><p className="eyebrow">A LITTLE LESS LOST</p><h2>Three steps.<br /><span className="serif-word">One good feeling.</span></h2></div>
          <p className="section-intro">No more asking around or hoping for the best. FINDIT makes it easier for your campus community to help out.</p>
        </div>
        <div className="steps-grid">
          {steps.map(({ number, title, body, icon: Icon, tone }) => (
            <article className="step-card" key={number}>
              <div className="step-top"><span className="step-number">{number}</span><span className={`step-icon ${tone}`}><Icon size={20} /></span></div>
              <h3>{title}</h3><p>{body}</p><div className="step-rule" />
            </article>
          ))}
        </div>
      </section>

      <section className="kindness-section">
        <div className="kindness-copy">
          <div className="eyebrow"><span className="eyebrow-dash" /> MORE THAN LOST & FOUND</div>
          <h2>Good people<br />deserve a little <span className="serif-word">credit.</span></h2>
          <p>Every return makes your campus stronger. Earn recognition for helping out, and inspire someone else to do the same.</p>
          <Link to="/login" className="kindness-link">Be part of the good <ArrowRight size={16} /></Link>
        </div>
        <div className="kindness-art">
          <div className="kindness-ring" />
          <div className="kindness-stat"><div className="stat-icon"><BadgeCheck size={20} /></div><div><span>YOUR GOOD DEEDS</span><strong>Make a difference.</strong></div><Heart size={18} className="stat-heart" /></div>
          <div className="kindness-note"><Sparkles size={15} /> Kindness is contagious</div>
          <div className="kindness-star star-a">✳</div><div className="kindness-star star-b">✳</div>
        </div>
      </section>

      <footer className="site-footer">
        <Link to="/" className="brand footer-brand"><span className="brand-mark"><Search size={17} strokeWidth={2.8} /></span><span>findit<span className="brand-period">.</span></span></Link>
        <p>Lost something? Found something? <strong>Make it matter.</strong></p>
        <div className="footer-links"><Link to="/login">Get started <ArrowRight size={14} /></Link><a href="#how-it-works"><HelpCircle size={15} /> How it works</a></div>
      </footer>
    </main>
  );
}
