import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarDays, MapPin, PackageSearch, Search } from 'lucide-react';
import { useSupabase } from '../hooks/useSupabase';
import { getDemoReports, onDemoReportsChanged, type DemoReport } from '../utils/demoStore';

type FeedItem = DemoReport & {
  status?: string;
  photos?: string[];
};

export default function CampusFeed() {
  const { supabase, user, isDemoMode, loading } = useSupabase();
  const [items, setItems] = useState<FeedItem[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [colour, setColour] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isDemoMode) {
      const update = () => {
        setItems(getDemoReports().map((report) => ({ ...report, photos: report.photoUrls ?? [], status: 'open' })));
      };
      update();
      return onDemoReportsChanged(update);
    }
    if (!user) return;
    let active = true;
    const load = async () => {
      const [lost, found] = await Promise.all([
        supabase.from('lost_items').select('*').order('created_at', { ascending: false }),
        supabase.from('found_items').select('*').order('created_at', { ascending: false }),
      ]);
      if (!active) return;
      if (lost.error || found.error) {
        setError(lost.error?.message || found.error?.message || 'Could not load campus items.');
        return;
      }
      const combined: FeedItem[] = [
        ...(lost.data ?? []).map((row) => ({
          id: row.lost_id,
          kind: 'lost' as const,
          name: row.name,
          category: row.category,
          colour: row.colour,
          location: row.location,
          description: row.description,
          reportDate: row.date_lost,
          createdAt: row.created_at,
          photos: row.photo_urls?.length ? row.photo_urls : (row.photo_url ? [row.photo_url] : []),
          status: row.status,
        })),
        ...(found.data ?? []).map((row) => ({
          id: row.found_id,
          kind: 'found' as const,
          name: row.name,
          category: row.category,
          colour: row.colour,
          location: row.location,
          description: row.description,
          reportDate: row.date_found,
          createdAt: row.created_at,
          photos: row.photo_urls?.length ? row.photo_urls : (row.photo_url ? [row.photo_url] : []),
          status: row.status,
        })),
      ];
      setItems(combined);
    };
    void load();
    return () => { active = false; };
  }, [isDemoMode, supabase, user]);

  const filtered = useMemo(() => items.filter((item) => {
    const haystack = `${item.name} ${item.description}`.toLowerCase();
    return (!search || haystack.includes(search.toLowerCase()))
      && (!category || item.category.toLowerCase() === category.toLowerCase())
      && (!colour || item.colour.toLowerCase() === colour.toLowerCase())
      && (!location || item.location.toLowerCase().includes(location.toLowerCase()))
      && (!date || item.reportDate.slice(0, 10) === date);
  }), [items, search, category, colour, location, date]);

  const categories = Array.from(new Set(items.map((item) => item.category))).sort();
  const colours = Array.from(new Set(items.map((item) => item.colour))).sort();

  if (loading) return <main className="app-loading"><PackageSearch size={20} /><p>Loading campus reports…</p></main>;

  return (
    <main className="campus-page">
      <header className="campus-header">
        <Link to="/dashboard" className="brand"><span className="brand-mark"><Search size={19} /></span><span>findit<span className="brand-period">.</span></span></Link>
        <Link to="/dashboard" className="report-back"><ArrowLeft size={15} /> Back to overview</Link>
      </header>
      <section className="campus-content">
        <div className="campus-heading"><p className="eyebrow">CAMPUS DISCOVERY</p><h1>Lost & found,<br /><span className="serif-word">close to home.</span></h1></div>
        {isDemoMode && <p className="demo-dashboard-note"><strong>Local demo feed</strong> These reports are saved only in this browser.</p>}
        {error && <p className="notice-error" role="alert">{error}</p>}
        <div className="campus-filters">
          <label className="campus-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search item name or details" /></label>
          <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category"><option value="">All categories</option>{categories.map((value) => <option key={value}>{value}</option>)}</select>
          <select value={colour} onChange={(event) => setColour(event.target.value)} aria-label="Filter by colour"><option value="">All colours</option>{colours.map((value) => <option key={value}>{value}</option>)}</select>
          <label className="campus-location"><MapPin size={15} /><input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Campus location" /></label>
          <label className="campus-date"><CalendarDays size={15} /><input type="date" value={date} onChange={(event) => setDate(event.target.value)} aria-label="Filter by date" /></label>
        </div>
        {filtered.length ? (
          <div className="campus-grid">
            {filtered.map((item) => (
              <article className="campus-card" key={`${item.kind}-${item.id}`}>
                <div className={`campus-card-photo ${item.photos?.[0] ? '' : 'has-no-photo'}`}>
                  {item.photos?.[0] ? <img src={item.photos[0]} alt={item.name} /> : <PackageSearch size={30} />}
                  <span className={`campus-kind ${item.kind}`}>{item.kind === 'lost' ? 'Lost' : 'Found'}</span>
                  {item.photos && item.photos.length > 1 && <span className="campus-photo-count">{item.photos.length} photos</span>}
                </div>
                <div className="campus-card-body">
                  <div className="campus-card-status"><span>{item.status || 'open'}</span><time>{new Date(item.reportDate).toLocaleDateString()}</time></div>
                  <h2>{item.name}</h2>
                  <p>{item.category} · {item.colour}</p>
                  <span className="campus-card-location"><MapPin size={13} /> {item.location}</span>
                  <Link className="campus-card-link" to={`/items/${item.kind}/${item.id}`}>View details</Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="campus-empty"><PackageSearch size={28} /><h2>No reports found</h2><p>Try clearing one of your filters or report a new item.</p></div>
        )}
      </section>
    </main>
  );
}
