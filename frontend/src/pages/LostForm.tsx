import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, FileText, MapPin, Search, Tag } from 'lucide-react';
import { useSupabase } from '../hooks/useSupabase';
import { saveDemoReport } from '../utils/demoStore';

export default function LostForm() {
  const { supabase, user, isDemoMode } = useSupabase();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    category: '',
    colour: '',
    brand: '',
    location: '',
    description: '',
    date_lost: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!user) {
      setError('Please log in before submitting a report.');
      return;
    }
    setSubmitting(true);
    if (isDemoMode) {
      try {
        saveDemoReport({ ...form, kind: 'lost', reportDate: form.date_lost });
        navigate('/dashboard');
      } catch (saveError) {
        setError(saveError instanceof Error ? saveError.message : 'Could not save your demo report.');
      } finally {
        setSubmitting(false);
      }
      return;
    }
    const { error: insertError } = await supabase.from('lost_items').insert({
      profile_id: user.id,
      name: form.name,
      category: form.category,
      colour: form.colour,
      brand: form.brand || null,
      location: form.location,
      description: form.description,
      date_lost: form.date_lost,
    });
    setSubmitting(false);
    if (insertError) setError(insertError.message);
    else navigate('/dashboard');
  };

  return (
    <main className="report-page">
      <header className="report-header">
        <Link to="/" className="brand"><span className="brand-mark"><Search size={19} strokeWidth={2.8} /></span><span>findit<span className="brand-period">.</span></span></Link>
        <Link to="/dashboard" className="report-back"><ArrowLeft size={15} /> Back to your space</Link>
      </header>
      <section className="report-wrap">
        <div className="report-heading">
          <span className="report-heading-icon report-lost-icon"><Search size={20} /></span>
          <p className="eyebrow">WE’LL HELP YOU LOOK</p>
          <h1>Let’s get your<br /><span className="serif-word">item back.</span></h1>
          <p>Share what you remember. A few useful details can help the right person recognize it.</p>
        </div>
        <form onSubmit={handleSubmit} className="report-form">
          <div className="report-form-title"><div><h2>About your item</h2><p>Fields marked <span>*</span> are required.</p></div><span className="report-step">01 <i /> 01</span></div>
          {error && <p className="report-error" role="alert">{error}</p>}
          <div className="report-fields">
            <label className="report-field" htmlFor="lost-name"><span><FileText size={14} /> Item name <b>*</b></span><input id="lost-name" name="name" required maxLength={100} placeholder="e.g. Blue notebook" value={form.name} onChange={handleChange} /></label>
            <label className="report-field" htmlFor="lost-category"><span><Tag size={14} /> Category <b>*</b></span><input id="lost-category" name="category" required maxLength={60} placeholder="e.g. Stationery" value={form.category} onChange={handleChange} /></label>
            <label className="report-field" htmlFor="lost-colour"><span>Colour <b>*</b></span><input id="lost-colour" name="colour" required maxLength={60} placeholder="e.g. Navy blue" value={form.colour} onChange={handleChange} /></label>
            <label className="report-field" htmlFor="lost-brand"><span>Brand <small>OPTIONAL</small></span><input id="lost-brand" name="brand" maxLength={60} placeholder="If you remember it" value={form.brand} onChange={handleChange} /></label>
            <label className="report-field" htmlFor="lost-location"><span><MapPin size={14} /> Where did you last see it? <b>*</b></span><input id="lost-location" name="location" required maxLength={120} placeholder="e.g. Library, second floor" value={form.location} onChange={handleChange} /></label>
            <label className="report-field" htmlFor="lost-date"><span><CalendarDays size={14} /> Date lost <b>*</b></span><input id="lost-date" name="date_lost" type="date" required value={form.date_lost} onChange={handleChange} /></label>
            <label className="report-field report-field-wide" htmlFor="lost-description"><span>Anything else that could help? <b>*</b></span><textarea id="lost-description" name="description" required maxLength={500} rows={4} placeholder="A sticker, a scratch, something inside? Keep a unique detail back for ownership verification." value={form.description} onChange={handleChange} /><small>{form.description.length}/500</small></label>
          </div>
          <div className="report-form-footer"><p><span>◎</span> Your details help the community identify your item.</p><button className="button button-dark report-submit" type="submit" disabled={submitting}>{submitting ? 'Sending report…' : 'Post lost item'} <ArrowRight size={16} /></button></div>
        </form>
      </section>
    </main>
  );
}
