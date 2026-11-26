import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, FileText, Heart, MapPin, Search, Tag } from 'lucide-react';
import { useSupabase } from '../hooks/useSupabase';
import { saveDemoReport } from '../utils/demoStore';
import PhotoUploader, { type SelectedPhoto } from '../components/PhotoUploader';

export default function FoundForm() {
  const { supabase, user, isDemoMode } = useSupabase();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    category: '',
    colour: '',
    location: '',
    description: '',
    date_found: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);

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
        const photoUrls = await Promise.all(photos.map((photo) => new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Could not preview this photo.'));
          reader.readAsDataURL(photo.file);
        })));
        saveDemoReport({ ...form, kind: 'found', reportDate: form.date_found, photoUrls });
        navigate('/dashboard');
      } catch (saveError) {
        setError(saveError instanceof Error ? saveError.message : 'Could not save your demo report.');
      } finally {
        setSubmitting(false);
      }
      return;
    }
    const photoUrls: string[] = [];
    const uploadedPaths: string[] = [];
    for (let index = 0; index < photos.length; index += 1) {
      const photo = photos[index];
      const extension = photo.file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const path = `${user.id}/found/${crypto.randomUUID()}.${extension}`;
      setPhotos((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, progress: 15 } : item));
      const { data, error: uploadError } = await supabase.storage
        .from('item-photos')
        .upload(path, photo.file, { cacheControl: '3600', upsert: false, contentType: photo.file.type });
      if (uploadError) {
        await supabase.storage.from('item-photos').remove(uploadedPaths);
        setSubmitting(false);
        setError(uploadError.message);
        return;
      }
      uploadedPaths.push(data.path);
      setPhotos((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, progress: 100 } : item));
      const { data: publicUrl } = supabase.storage.from('item-photos').getPublicUrl(data.path);
      photoUrls.push(publicUrl.publicUrl);
    }
    const { data: report, error: insertError } = await supabase.from('found_items').insert({
      profile_id: user.id,
      name: form.name,
      category: form.category,
      colour: form.colour,
      location: form.location,
      description: form.description,
      date_found: form.date_found,
      photo_url: photoUrls[0] ?? null,
      photo_urls: photoUrls,
    }).select('found_id').single();
    setSubmitting(false);
    if (insertError) {
      await supabase.storage.from('item-photos').remove(uploadedPaths);
      setError(insertError.message);
    }
    else {
      await supabase.rpc('generate_matches', { p_lost_id: null, p_found_id: report.found_id });
      navigate('/dashboard');
    }
  };

  return (
    <main className="report-page">
      <header className="report-header">
        <Link to="/" className="brand"><span className="brand-mark"><Search size={19} strokeWidth={2.8} /></span><span>findit<span className="brand-period">.</span></span></Link>
        <Link to="/dashboard" className="report-back"><ArrowLeft size={15} /> Back to your space</Link>
      </header>
      <section className="report-wrap">
        <div className="report-heading">
          <span className="report-heading-icon report-found-icon"><Heart size={20} /></span>
          <p className="eyebrow">YOU’RE SOMEONE’S GOOD NEWS</p>
          <h1>Help it find<br /><span className="serif-word">its way home.</span></h1>
          <p>Thank you for looking out for your campus. Tell us where you found it, and we’ll help connect the dots.</p>
        </div>
        <form onSubmit={handleSubmit} className="report-form">
          <div className="report-form-title"><div><h2>About the item</h2><p>Fields marked <span>*</span> are required.</p></div><span className="report-step">01 <i /> 01</span></div>
          {error && <p className="report-error" role="alert">{error}</p>}
          <div className="report-fields">
            <label className="report-field" htmlFor="found-name"><span><FileText size={14} /> Item name <b>*</b></span><input id="found-name" name="name" required maxLength={100} placeholder="e.g. Blue notebook" value={form.name} onChange={handleChange} /></label>
            <label className="report-field" htmlFor="found-category"><span><Tag size={14} /> Category <b>*</b></span><input id="found-category" name="category" required maxLength={60} placeholder="e.g. Stationery" value={form.category} onChange={handleChange} /></label>
            <label className="report-field" htmlFor="found-colour"><span>Colour <b>*</b></span><input id="found-colour" name="colour" required maxLength={60} placeholder="e.g. Navy blue" value={form.colour} onChange={handleChange} /></label>
            <label className="report-field" htmlFor="found-location"><span><MapPin size={14} /> Where did you find it? <b>*</b></span><input id="found-location" name="location" required maxLength={120} placeholder="e.g. Library, second floor" value={form.location} onChange={handleChange} /></label>
            <label className="report-field" htmlFor="found-date"><span><CalendarDays size={14} /> Date found <b>*</b></span><input id="found-date" name="date_found" type="date" required value={form.date_found} onChange={handleChange} /></label>
            <label className="report-field report-field-wide" htmlFor="found-description"><span>Describe it without giving it all away <b>*</b></span><textarea id="found-description" name="description" required maxLength={500} rows={4} placeholder="A general description helps the owner recognize it. Keep one unique detail private for verification." value={form.description} onChange={handleChange} /><small>{form.description.length}/500</small></label>
          </div>
          <div className="report-photo-section">
            <PhotoUploader photos={photos} onChange={setPhotos} disabled={submitting} demoMode={isDemoMode} />
          </div>
          <div className="report-form-footer"><p><span>◎</span> We’ll help the right person find their way to you.</p><button className="button button-dark report-submit" type="submit" disabled={submitting}>{submitting ? 'Sending report…' : 'Post found item'} <ArrowRight size={16} /></button></div>
        </form>
      </section>
    </main>
  );
}
