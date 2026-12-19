import React from 'react';

export interface FavoriteButtonProps {
  breed: string;
  isFavorite: boolean;
  onToggleFavorite: (breed: string) => void;
}

export default function FavoriteButton({
  breed,
  isFavorite,
  onToggleFavorite,
}: FavoriteButtonProps) {
  return (
    <button
      type="button"
      className={`favorite-btn ${isFavorite ? 'is-favorite' : ''}`}
      onClick={() => onToggleFavorite(breed)}
      aria-pressed={isFavorite}
    >
      {isFavorite ? '★ במועדפים' : '☆ הוסף למועדפים'}
    </button>
  );
}