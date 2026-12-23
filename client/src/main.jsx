// Titik awal (entry point) aplikasi React di browser (Presentation Layer).
// File ini memuat CSS global lalu menampilkan komponen App di dalam elemen root pada index.html.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Menempelkan seluruh aplikasi React ke dalam div dengan id root di index.html.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
