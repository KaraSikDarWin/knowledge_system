import { useState } from 'react';
import { Link } from 'react-router-dom';
import MusicGenres from '../apps/musicgenres';
import MusicFeatures from '../apps/musicfeatures';
import PossibleValues from '../apps/possiblevalues';
import FeaturesForGenres from '../apps/featuresforgenres';
import EnterFeaturesForGenres from '../apps/enterfeaturesforgenres';
import FullKnowledge from '../apps/fullknowledge';

function AdminPage({ features, setFeatures, genres, setgenres }) {
  const [step, setStep] = useState(0);

  // Сохранение в localStorage
  const saveToLocalStorage = () => {
    const data = { features, genres };
    localStorage.setItem('musicKnowledgeBase', JSON.stringify(data));
    alert('База знаний сохранена в localStorage!');
  };


  // Экспорт в JSON файл
  const exportToJSON = () => {
    const data = { features, genres };
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `music_knowledge_base_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    alert('База знаний экспортирована в JSON файл!');
  };

  // Импорт из JSON файла
  const importFromJSON = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        
        // Проверяем структуру данных
        if (data.features && data.genres) {
          setFeatures(data.features);
          setgenres(data.genres);
          
          // Сохраняем также в localStorage
          localStorage.setItem('musicKnowledgeBase', JSON.stringify(data));
          
          alert('База знаний успешно импортирована из JSON файла!');
        } else {
          alert('Неверная структура файла. Ожидаются поля features и genres');
        }
      } catch (error) {
        console.error('Ошибка парсинга JSON:', error);
        alert('Ошибка при чтении файла. Убедитесь, что это корректный JSON файл');
      }
    };
    reader.readAsText(file);
    
    // Сбрасываем input, чтобы можно было загрузить тот же файл снова
    event.target.value = '';
  };

  // Очистка всей базы знаний
  const clearKnowledgeBase = () => {
    if (window.confirm('Вы уверены, что хотите очистить всю базу знаний? Это действие нельзя отменить!')) {
      const emptyFeatures = [];
      const emptyGenres = [];
      setFeatures(emptyFeatures);
      setgenres(emptyGenres);
      localStorage.removeItem('musicKnowledgeBase');
      alert('База знаний очищена!');
    }
  };

  return (
    <div className="row g-0">
      {/* Навигационная панель сверху */}
      <nav className="navbar navbar-dark bg-dark px-3">
        <span className="navbar-brand">🎵 Музыкальная база знаний - Админ</span>
        <Link to="/user" className="btn btn-outline-light">
          Перейти в режим пользователя
        </Link>
      </nav>

      {/* Sidebar */}
      <div className="col-3 min-vh-100 bg-primary text-white p-3">
        <h5 className="text-center mb-4 fw-bold">
          Панель управления
        </h5>

        <div className="d-grid gap-2">
          <div
            className={`btn ${step === 0 ? "btn-light text-primary" : "btn-outline-light"}`}
            onClick={() => setStep(0)}
          >
            Жанры музыки
          </div>

          <div
            className={`btn ${step === 1 ? "btn-light text-primary" : "btn-outline-light"}`}
            onClick={() => setStep(1)}
          >
            Свойства
          </div>

          <div
            className={`btn ${step === 2 ? "btn-light text-primary" : "btn-outline-light"}`}
            onClick={() => setStep(2)}
          >
            Возможные значения
          </div>

          <div
            className={`btn ${step === 3 ? "btn-light text-primary" : "btn-outline-light"}`}
            onClick={() => setStep(3)}
          >
            Описание свойств жанра
          </div>

          <div
            className={`btn ${step === 4 ? "btn-light text-primary" : "btn-outline-light"}`}
            onClick={() => setStep(4)}
          >
            Значения для жанра
          </div>

          <div
            className={`btn ${step === 5 ? "btn-light text-primary" : "btn-outline-light"}`}
            onClick={() => setStep(5)}
          >
            Проверить полноту знаний
          </div>

          <hr className="bg-white" />

          {/* Группа кнопок для работы с файлами */}
          <div className="mb-2">
            <button
              className="btn btn-outline-light w-100 mb-2"
              onClick={exportToJSON}
            >
              📤 Экспортировать в JSON
            </button>
            
            <label className="btn btn-outline-light w-100 mb-2">
              📥 Импортировать из JSON
              <input
                type="file"
                accept=".json"
                onChange={importFromJSON}
                style={{ display: 'none' }}
              />
            </label>
            
            <button
              className="btn btn-outline-light w-100 mb-2"
              onClick={saveToLocalStorage}
            >
              💾 Сохранить в localStorage
            </button>
            
          </div>

          <hr className="bg-white" />

          {/* Кнопка очистки */}
          <div className="mb-2">
            <button
              className="btn btn-danger w-100"
              onClick={clearKnowledgeBase}
            >
              🗑️ Очистить базу знаний
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="col-9 bg-white p-0">
        {step === 0 && (
          <div className="container-fluid p-0">
            <MusicGenres genres={genres} setgenres={setgenres} />
          </div>
        )}

        {step === 1 && (
          <div className="container-fluid p-0">
            <MusicFeatures features={features} setfeatures={setFeatures} />
          </div>
        )}

        {step === 2 && (
          <div className="row g-0">
            <PossibleValues features={features} setFeatures={setFeatures} />
          </div>
        )}

        {step === 3 && (
          <div className="row g-0">
            <FeaturesForGenres
              features={features}
              genres={genres}
              setgenres={setgenres}
              setFeatures={setFeatures}
            />
          </div>
        )}

        {step === 4 && (
          <div className="row g-0">
            <EnterFeaturesForGenres
              features={features}
              setgenres={setgenres}
              genres={genres}
            />
          </div>
        )}

        {step === 5 && (
          <div className="container-fluid p-0">
            <FullKnowledge
              features={features}
              genres={genres}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPage;