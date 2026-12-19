import React from 'react';
import { NavLink } from '../router';

export interface NavbarProps {
  totalBreeds: number;
  favoritesCount: number;
  onOpenFavorites: () => void;
}

export default function Navbar({
  totalBreeds,
  favoritesCount,
  onOpenFavorites,
}: NavbarProps) {
  return (
    <header className="navbar" dir="rtl">
      <div className="navbar-container">
        <NavLink to="/" className="navbar-brand" end>
          <span className="brand-icon" aria-hidden="true">
            🐾
          </span>
          <span className="brand-text">
            <strong>DogCEO</strong>
            <small>Breed Explorer TS</small>
          </span>
        </NavLink>

        <nav className="navbar-links" aria-label="ניווט ראשי">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            דף נחיתה
          </NavLink>

          <NavLink
            to="/explorer"
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            קטלוג גזעים
            {totalBreeds > 0 && (
              <span className="nav-badge">{totalBreeds}</span>
            )}
          </NavLink>

          <button
            type="button"
            className="nav-item favorites-btn"
            aria-label="צפייה בגזעים מועדפים"
            onClick={onOpenFavorites}
          >
            <span>★ מועדפים</span>
            <span className="nav-badge">{favoritesCount}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}