import './App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import AdminPage from './pages/admin';
import UserPage from './pages/user';
import KnowledgeBase from './pages/knowledgeBase';

function App() {
  // Данные теперь живут на самом верхнем уровне
  const [features, setFeatures] = useState([
  ]);

  const [genres, setgenres] = useState([
  ]);

  // Загрузка из localStorage
  useEffect(() => {
    const savedData = localStorage.getItem('musicKnowledgeBase');
    if (savedData) {
      try {
        const { features: savedFeatures, genres: savedGenres } = JSON.parse(savedData);
        setFeatures(savedFeatures);
        setgenres(savedGenres);
        console.log('Данные загружены из localStorage');
      } catch (error) {
        console.error('Ошибка загрузки данных:', error);
      }
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route
          path="/admin/*"
          element={
            <AdminPage
              features={features}
              setFeatures={setFeatures}
              genres={genres}
              setgenres={setgenres}
            />
          }
        />
        <Route
          path="/user/*"
          element={
            <UserPage
              features={features}
              genres={genres}
              setFeatures={setFeatures}
              setgenres={setgenres} />
          } />

        <Route
          path="/knowledge-base/*"
          element={
            <KnowledgeBase features={features} genres={genres} />
          } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;