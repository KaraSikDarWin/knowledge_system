// pages/KnowledgeBase.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function KnowledgeBase({ features, genres }) {
  const navigate = useNavigate();
  const [selectedGenreId, setSelectedGenreId] = useState(null);
  const [selectedFeatureId, setSelectedFeatureId] = useState(null);

  // Получаем выбранный жанр
  const selectedGenre = genres.find(g => g.id === selectedGenreId);

  // Получаем свойства для выбранного жанра
  const getFeaturesForSelectedGenre = () => {
    if (!selectedGenreId) return [];
    return features.filter(f => selectedGenre?.featureIds?.includes(f.id));
  };

  // Получаем значение свойства для выбранного жанра
  const getFeatureValue = (featureId) => {
    if (!selectedGenreId) return null;
    return selectedGenre?.featureValues?.[featureId];
  };

  const featuresForSelectedGenre = getFeaturesForSelectedGenre();
  const selectedFeature = features.find(f => f.id === selectedFeatureId);
  const selectedFeatureValue = selectedFeatureId ? getFeatureValue(selectedFeatureId) : null;

  // Форматирование значения для отображения
  const formatValue = (value, type) => {
    if (!value) return '';
    if (type === 'float') {
      return value.toFixed(2);
    }
    return value;
  };

  return (
    <div className="container-fluid p-0">
      {/* Верхняя навигационная панель */}
      <nav className="navbar navbar-dark bg-primary px-3">
        <span className="navbar-brand fw-bold">
          📚 Классификатор музыкальных композиций - База знаний
        </span>
      </nav>

      {/* Три колонки */}
      <div className="row g-0">
        {/* Первая колонка - Жанры музыки */}
        <div className="col-3 min-vh-100 bg-light border-end">
          <div className="p-3 fw-bold border-bottom bg-white">
            Жанры музыки
          </div>
          {genres.map((item) => (
            <div
              key={item.id}
              className={`p-3 border-bottom d-flex justify-content-between align-items-center ${
                selectedGenreId === item.id ? 'bg-primary text-white' : ''
              }`}
              style={{ cursor: 'pointer' }}
              onClick={() => {
                setSelectedGenreId(item.id);
                setSelectedFeatureId(null);
              }}
            >
              <span className={selectedGenreId === item.id ? 'fw-bold' : ''}>
                {item.name}
              </span>
              {item.featureIds?.length > 0 && (
                <span className={`badge ${selectedGenreId === item.id ? 'bg-white text-primary' : 'bg-secondary'}`}>
                  {item.featureIds.length}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Вторая колонка - Свойства жанра */}
        <div className="col-4 min-vh-100 bg-white border-end p-0">
          <div className="p-3 fw-bold border-bottom bg-light">
            Свойства {selectedGenre ? `жанра "${selectedGenre.name}"` : ''}
          </div>
          
          {selectedGenreId ? (
            featuresForSelectedGenre.length > 0 ? (
              featuresForSelectedGenre.map((item) => {
                const value = getFeatureValue(item.id);
                return (
                  <div
                    key={item.id}
                    className={`p-3 border-bottom d-flex justify-content-between align-items-center ${
                      selectedFeatureId === item.id ? 'bg-primary text-white' : ''
                    }`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedFeatureId(item.id)}
                  >
                    <span className={selectedFeatureId === item.id ? 'fw-bold' : ''}>
                      {item.name}
                    </span>
                    {value && (
                      <span className={`badge ${selectedFeatureId === item.id ? 'bg-white text-primary' : 'bg-success'}`}>
                        ✓
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="p-4 text-muted text-center">
                У этого жанра нет свойств
              </div>
            )
          ) : (
            <div className="p-4 text-muted text-center">
              Выберите жанр слева
            </div>
          )}
        </div>

        {/* Третья колонка - Значение свойства */}
        <div className="col-5 min-vh-100 bg-light p-4">
          {selectedGenreId && selectedFeatureId && selectedFeatureValue ? (
            <div>
              <h4 className="mb-4">
                {selectedFeature?.name}
              </h4>
              
              <div className="card mb-4">
                <div className="card-body">
                  <h6 className="card-subtitle mb-3 text-muted">
                    Значение для жанра "{selectedGenre?.name}"
                  </h6>
                  
                  <div className="d-flex align-items-center justify-content-around p-3 bg-white rounded border">
                    <div className="text-center">
                      <div className="text-muted small mb-1">От</div>
                      <div className="h4 text-primary">
                        {formatValue(selectedFeatureValue.min, selectedFeatureValue.type)}
                      </div>
                    </div>
                    
                    <div className="h4 text-muted">—</div>
                    
                    <div className="text-center">
                      <div className="text-muted small mb-1">До</div>
                      <div className="h4 text-primary">
                        {formatValue(selectedFeatureValue.max, selectedFeatureValue.type)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 text-muted small">
                    Тип значения: {selectedFeatureValue.type === 'float' ? 'Вещественное число' : 'Целое число'}
                  </div>
                </div>
              </div>
            </div>
          ) : selectedGenreId && selectedFeatureId ? (
            <div className="alert alert-info">
              Для свойства "{selectedFeature?.name}" в жанре "{selectedGenre?.name}" не заданы значения
            </div>
          ) : selectedGenreId ? (
            <div className="text-muted text-center mt-5">
              Выберите свойство из списка
            </div>
          ) : (
            <div className="text-muted text-center mt-5">
              Выберите жанр и свойство для просмотра значений
            </div>
          )}

          {/* Кнопка возврата */}
          <div className="mt-4">
            <button
              className="btn btn-outline-primary"
              onClick={() => navigate('/user')}
            >
              ← Вернуться к заданию значений свойств
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default KnowledgeBase;