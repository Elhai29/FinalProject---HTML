import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from '../router';
import { fetchBreedImages } from '../services/dogApi';

export default function BreedDetailsPage() {
  const { name } = useParams<{ name: string }>();
  const navigate = useNavigate();
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!name) return;
    let active = true;
    setLoading(true);
    setError(null);

    fetchBreedImages(name.toLowerCase(), '', 8)
      .then((imgs) => {
        if (active) setImages(imgs);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'שגיאה בטעינת תמונות הגזע');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [name]);

  return (
    <section className="breed-details-page">
      <button type="button" className="btn-secondary" onClick={() => navigate('/explorer')}>
        ← חזרה לקטלוג
      </button>
      <h1>פרטי גזע: {name?.toUpperCase()}</h1>
      {loading && <p>טוען תמונות...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && (
        <div className="images-grid">
          {images.map((url, idx) => (
            <div key={`${url}-${idx}`} className="image-card">
              <img src={url} alt={`${name} ${idx + 1}`} loading="lazy" />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}