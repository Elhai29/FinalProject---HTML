import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from './router';
import App from './App';
import './App.css';
import './styles.css';
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element not found');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);