import { useEffect, useState } from 'react';
import { ArrowLeft, MapPin, PackageSearch, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useSupabase } from '../hooks/useSupabase';
import { getDemoReports } from '../utils/demoStore';

export default function ItemDetail() {
  const { kind, itemId } = useParams();
  const { supabase, user, isDemoMode } = useSupabase();
  const [item, setItem] = useState<any>(null);
  const [matches, setMatches] = useState<any[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      if (isDemoMode) {
        const found = getDemoReports().find((report) => report.id === itemId && report.kind === kind);
        if (active) setItem(found ? {
          name: found.name,
          category: found.category,
          colour: found.colour,
          location: found.location,
          description: found.description,
          status: 'open',
          photo_urls: found.photoUrls ?? [],
        } : null);
        if (active) setLoading(false);
        return;
      }
      if (!user || !kind) {
        if (active) setLoading(false);
        return;
      }
      const table = kind === 'lost' ? 'lost_items' : 'found_items';
      const idColumn = kind === 'lost' ? 'lost_id' : 'found_id';
      const { data, error: itemError } = await supabase.from(table).select('*').eq(idColumn, itemId).maybeSingle();
      if (!active) return;
      if (itemError) setError(itemError.message);
      else setItem(data);

      if (data) {
        const matchColumn = kind === 'lost' ? 'lost_id' : 'found_id';
        const { data: matchData, error: matchError } = await supabase
          .from('matches')
          .select('*')
          .eq(matchColumn, itemId)
          .order('score', { ascending: false });
        if (active) {
          if (matchError) setError(matchError.message);
          else setMatches(matchData ?? []);
        }
      }
      if (active) setLoading(false);
    };
    void load();
    return () => { active = false; };
  }, [isDemoMode, itemId, kind, supabase, user]);

  const photos = item?.photo_urls?.length
    ? item.photo_urls
    : item?.photo_url ? [item.photo_url] : [];

  return (
    <main className="match-page">
      <header className="campus-header">
        <Link to="/feed" className="brand"><span className="brand-mark">F</span><span>findit<span className="brand-period">.</span></span></Link>
        <Link to="/feed" className="report-back"><ArrowLeft size={15} /> Back to campus feed</Link>
      </header>
      <section className="match-wrap">
        {loading ? <p className="app-loading">Loading item details…</p> : (
          <>
            {error && <p className="notice-error" role="alert">{error}</p>}
            {!item ? <div className="campus-empty"><PackageSearch size={28} /><h2>Item not found</h2></div> : (
              <>
                <p className="eyebrow">{kind === 'lost' ? 'LOST ITEM' : 'FOUND ITEM'} · {item.status || 'open'}</p>
                <h1>{item.name}</h1>
                {photos.length ? (
                  <div className="item-gallery" aria-label={`${item.name} photo gallery`}>
                    {photos.map((photo: string, index: number) => (
                      <button type="button" key={photo} onClick={() => setSelectedPhoto(photo)} aria-label={`View ${item.name} photo ${index + 1} full size`}>
                        <img src={photo} alt={`${item.name} photo ${index + 1}`} />
                      </button>
                    ))}
                  </div>
                ) : <div className="item-no-photo"><PackageSearch size={30} /><span>No photos uploaded</span></div>}
                <div className="item-detail-card">
                  <p><strong>Category</strong>{item.category}</p>
                  <p><strong>Colour</strong>{item.colour}</p>
                  <p><strong>Location</strong><span><MapPin size={13} /> {item.location}</span></p>
                  <p className="item-description"><strong>Description</strong>{item.description}</p>
                </div>
                <h2 className="possible-heading">Possible matches</h2>
                {matches.length ? (
                  <div className="possible-matches">
                    {matches.map((match) => (
                      <Link key={match.match_id} to={`/match/${match.match_id}`} className="possible-match">
                        <strong>{match.score}%</strong><span>{match.explanation}</span>
                      </Link>
                    ))}
                  </div>
                ) : <p className="campus-empty-inline">{isDemoMode ? 'Match records are generated in live Supabase mode.' : 'No possible matches yet.'}</p>}
              </>
            )}
          </>
        )}
      </section>
      {selectedPhoto && (
        <div className="photo-lightbox" role="dialog" aria-modal="true" aria-label="Full-size item photo" onClick={() => setSelectedPhoto(null)}>
          <button type="button" aria-label="Close full-size photo" onClick={() => setSelectedPhoto(null)}><X size={20} /></button>
          <img src={selectedPhoto} alt="Full-size item" onClick={(event) => event.stopPropagation()} />
        </div>
      )}
    </main>
  );
}
