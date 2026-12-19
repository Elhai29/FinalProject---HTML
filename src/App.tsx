import React, { useEffect, useMemo, useState } from 'react';
import { Route, Routes, useNavigate } from './router';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import ExplorerPage from './pages/ExplorerPage';
import BreedDetailsPage from './pages/BreedDetailsPage';
import NotFoundPage from './pages/NotFoundPage';
import { fetchAllBreeds, type BreedsMap } from './services/dogApi';

const FAVORITES_STORAGE_KEY = 'dogceo_favorites';

function loadInitialFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

export default function App() {
  const navigate = useNavigate();

  const [breedsMap, setBreedsMap] = useState<BreedsMap>({});
  const [loadingBreeds, setLoadingBreeds] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(loadInitialFavorites);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState<boolean>(false);

  useEffect(() => {
    let isActive = true;
    setLoadingBreeds(true);
    setError(null);

    fetchAllBreeds()
      .then((data) => {
        if (!isActive) return;
        setBreedsMap(data);
      })
      .catch((err: unknown) => {
        if (!isActive) return;
        const message =
          err instanceof Error ? err.message : 'שגיאה בטעינת רשימת הגזעים.';
        setError(message);
      })
      .finally(() => {
        if (!isActive) return;
        setLoadingBreeds(false);
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // התעלם משגיאות אחסון מקומי (למשל מצב גלישה פרטי)
    }
  }, [favorites]);

  const totalBreeds = useMemo(
  () => Object.keys(breedsMap).length,
  [breedsMap]
);

const totalSubBreeds = useMemo(
  () =>
    Object.values(breedsMap).reduce<number>(
      (sum, subBreeds) =>
        sum + (Array.isArray(subBreeds) ? subBreeds.length : 0),
      0
    ),
  [breedsMap]
);
  const handleToggleFavorite = (breed: string): void => {
    if (!breed) return;
    setFavorites((prev) =>
      prev.includes(breed)
        ? prev.filter((item) => item !== breed)
        : [...prev, breed]
    );
  };

  return (
    <div className="app-wrapper">
      <Navbar
        totalBreeds={totalBreeds}
        favoritesCount={favorites.length}
        onOpenFavorites={() => setIsFavoritesOpen(true)}
      />

      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={
              <LandingPage
                totalBreeds={totalBreeds}
                totalSubBreeds={totalSubBreeds}
                loading={loadingBreeds}
              />
            }
          />
          <Route path="/breed/:breed" element={<BreedDetailsPage />} />
          <Route
            path="/explorer"
            element={
              <ExplorerPage
                breedsMap={breedsMap}
                loadingBreeds={loadingBreeds}
                error={error}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
              />
            }
          />
          <Route
            path="/explorer"
            element={
              <ExplorerPage
                breedsMap={breedsMap}
                loadingBreeds={loadingBreeds}
                error={error}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {isFavoritesOpen && (
        <div
          className="favorites-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="הגזעים המועדפים שלי"
          onClick={() => setIsFavoritesOpen(false)}
        >
          <div
            className="favorites-modal"
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="favorites-modal-header">
              <h3>הגזעים המועדפים שלי ({favorites.length})</h3>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setIsFavoritesOpen(false)}
              >
                סגור
              </button>
            </div>

            {favorites.length === 0 ? (
              <p className="status-text">עדיין לא הוספת גזעים למועדפים.</p>
            ) : (
              <div className="favorites-list">
                {favorites.map((breed) => (
                  <div key={breed} className="favorite-item">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setIsFavoritesOpen(false);
                        navigate(`/breed/${breed}`);
                      }}
                    >
                      {breed}
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleToggleFavorite(breed)}
                    >
                      הסר
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}