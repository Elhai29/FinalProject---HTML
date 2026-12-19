import React from 'react';
import { Link } from '../router';

export default function NotFoundPage() {
  return (
    <section className="status-box">
      <h1>404 - העמוד לא נמצא</h1>
      <p>הכתובת שביקשת אינה קיימת במערכת.</p>
      <Link to="/" className="btn-primary">
        חזרה לדף הבית
      </Link>
    </section>
  );
}