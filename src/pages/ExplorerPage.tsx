import React, { useEffect, useMemo, useState } from 'react';
import FavoriteButton from '../components/FavoriteButton';
import ImageModal from '../components/ImageModal';
import { useNavigate } from '../router';
import {
  DOG_TABS,
  fetchBreedImages,
  getBreedsForTab,
  type BreedsMap,
  type DogTabId,
} from '../services/dogApi';

export interface ExplorerPageProps {
  breedsMap: BreedsMap;
  loadingBreeds: boolean;
  error: string | null;
  favorites: string[];
  onToggleFavorite: (breed: string) => void;
}

export default function ExplorerPage({
  breedsMap,
  loadingBreeds,
  error,
  favorites = [],
  onToggleFavorite,
}: ExplorerPageProps) {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<DogTabId>(DOG_TABS[0].id);
  const [selectedBreed, setSelectedBreed] = useState<string>('');
  const [selectedSubBreed, setSelectedSubBreed] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [images, setImages] = useState<string[]>([]);
  const [loadingImages, setLoadingImages] = useState<boolean>(false);
  const [refreshTick, setRefreshTick] = useState<number>(0);
  const [modalImage, setModalImage] = useState<string | null>(null);

  const currentTabInfo = useMemo(
    () => DOG_TABS.find((tab) => tab.id === activeTab) || DOG_TABS[0],
    [activeTab]
  );

  const tabBreeds = useMemo<string[]>(() => {
    const breedsInTab = getBreedsForTab(breedsMap, activeTab);
    const query = searchQuery.trim().toLowerCase();
    if (!query) return breedsInTab;
    return breedsInTab.filter((breed) => breed.toLowerCase().includes(query));
  }, [breedsMap, activeTab, searchQuery]);

  // בחירת גזע ברירת מחדל כשמחליפים לשונית או סינון
  useEffect(() => {
    if (tabBreeds.length === 0) {
      setSelectedBreed('');
      setSelectedSubBreed('');
      setImages([]);
      return;
    }

    if (!selectedBreed || !tabBreeds.includes(selectedBreed)) {
      setSelectedBreed(tabBreeds[0]);
      setSelectedSubBreed('');
    }
  }, [tabBreeds, selectedBreed]);

  const currentBreedIndex = tabBreeds.indexOf(selectedBreed);

  const handlePrevBreed = (): void => {
    if (currentBreedIndex > 0) {
      setSelectedBreed(tabBreeds[currentBreedIndex - 1]);
      setSelectedSubBreed('');
    }
  };

  const handleNextBreed = (): void => {
    if (currentBreedIndex >= 0 && currentBreedIndex < tabBreeds.length - 1) {
      setSelectedBreed(tabBreeds[currentBreedIndex + 1]);
      setSelectedSubBreed('');
    }
  };

  const subBreeds = useMemo<string[]>(
    () => (selectedBreed ? breedsMap[selectedBreed] ?? [] : []),
    [breedsMap, selectedBreed]
  );

  // טעינת תמונות עבור הגזע / תת-הגזע הנבחר + תמיכה ברענון
  useEffect(() => {
    if (!selectedBreed) {
      setImages([]);
      return;
    }

    let isActive = true;
    setLoadingImages(true);

    fetchBreedImages(selectedBreed, selectedSubBreed, 12)
      .then((urls) => {
        if (isActive) setImages(urls);
      })
      .catch(() => {
        if (isActive) setImages([]);
      })
      .finally(() => {
        if (isActive) setLoadingImages(false);
      });

    return () => {
      isActive = false;
    };
  }, [selectedBreed, selectedSubBreed, refreshTick]);

  if (loadingBreeds) {
    return (
      <div className="status-box" role="status">
        <p>טוען את מאגר גזעי הכלבים מה-API...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="status-box error-box" role="alert">
        <h2>שגיאה בטעינת הנתונים</h2>
        <p>{error}</p>
      </div>
    );
  }

  const displayBreedTitle = selectedSubBreed
    ? `${selectedBreed} (${selectedSubBreed})`
    : selectedBreed;

  return (
    <div className="explorer-page" dir="rtl">
      <section className="tabs-header">
        <div className="tabs-list" role="tablist" aria-label="קטגוריות גזעים">
          {DOG_TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`tab-btn ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSelectedSubBreed('');
                }}
              >
                <span className="tab-icon">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <p className="tab-description">{currentTabInfo.description}</p>
      </section>

      <section className="explorer-controls">
        <input
          type="search"
          className="search-input"
          placeholder="חפש גזע בלשונית..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="חיפוש גזע"
        />

        <div className="breed-stepper">
          <button
            type="button"
            className="btn-secondary"
            onClick={handlePrevBreed}
            disabled={currentBreedIndex <= 0}
          >
            הקודם
          </button>

          <span className="stepper-counter">
            {tabBreeds.length > 0 && currentBreedIndex >= 0
              ? `${currentBreedIndex + 1} מתוך ${tabBreeds.length}`
              : `0 מתוך ${tabBreeds.length}`}
          </span>

          <button
            type="button"
            className="btn-secondary"
            onClick={handleNextBreed}
            disabled={
              currentBreedIndex === -1 ||
              currentBreedIndex >= tabBreeds.length - 1
            }
          >
            הבא
          </button>
        </div>
      </section>

      <section className="breeds-bar">
        <h2>גזעים בלשונית &quot;{currentTabInfo.label}&quot;:</h2>

        {tabBreeds.length === 0 ? (
          <p className="status-text">לא נמצאו גזעים התואמים לחיפוש.</p>
        ) : (
          <div className="breeds-pills">
            {tabBreeds.map((breed) => {
              const subCount = breedsMap[breed]?.length ?? 0;
              const isSelected = breed === selectedBreed;

              return (
                <button
                  key={breed}
                  type="button"
                  className={`breed-pill ${isSelected ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedBreed(breed);
                    setSelectedSubBreed('');
                  }}
                >
                  <span>{breed}</span>
                  {subCount > 0 && (
                    <span className="sub-count">({subCount})</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {subBreeds.length > 0 && (
        <section className="subbreeds-bar">
          <h3>תת-גזעים עבור {selectedBreed}:</h3>
          <div className="subbreed-pills">
            <button
              type="button"
              className={`sub-pill ${selectedSubBreed === '' ? 'active' : ''}`}
              onClick={() => setSelectedSubBreed('')}
            >
              כל הווריאציות ({subBreeds.length})
            </button>

            {subBreeds.map((sub) => (
              <button
                key={sub}
                type="button"
                className={`sub-pill ${selectedSubBreed === sub ? 'active' : ''}`}
                onClick={() => setSelectedSubBreed(sub)}
              >
                {sub}
              </button>
            ))}
          </div>
        </section>
      )}

      {selectedBreed && (
        <section className="gallery-section">
          <div className="gallery-toolbar">
            <h2>{displayBreedTitle}</h2>

            <div className="gallery-actions">
              <FavoriteButton
                breed={selectedBreed}
                isFavorite={favorites.includes(selectedBreed)}
                onToggleFavorite={onToggleFavorite}
              />

              <button
                type="button"
                className="btn-secondary"
                onClick={() => setRefreshTick((prev) => prev + 1)}
                disabled={loadingImages}
              >
                טען תמונות חדשות
              </button>

              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate(`/breed/${selectedBreed}`)}
              >
                עמוד הגזע ({selectedBreed})
              </button>
            </div>
          </div>

          {loadingImages ? (
            <div className="status-box" role="status">
              <p>טוען תמונות...</p>
            </div>
          ) : images.length === 0 ? (
            <p className="status-text">לא נמצאו תמונות עבור הגזע שנבחר.</p>
          ) : (
            <div className="images-grid">
              {images.map((url) => (
                <button
                  key={url}
                  type="button"
                  className="image-card"
                  onClick={() => setModalImage(url)}
                >
                  <img
                    src={url}
                    alt={`${displayBreedTitle} dog`}
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      <ImageModal
        imageUrl={modalImage}
        breedName={`${selectedBreed} ${selectedSubBreed}`.trim()}
        onClose={() => setModalImage(null)}
      />
    </div>
  );
}