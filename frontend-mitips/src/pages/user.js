// pages/UserPage.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function UserPage({ features, setFeatures, genres, setgenres }) {
  const navigate = useNavigate();
  const [selectedFeatureId, setSelectedFeatureId] = useState(null);
  const [inputValue, setInputValue] = useState('');
  const [userValues, setUserValues] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [matchingGenres, setMatchingGenres] = useState([]);
  const [exclusionLogs, setExclusionLogs] = useState([]);
  const [showNeuralResults, setShowNeuralResults] = useState(false);
  const [neuralPredictions, setNeuralPredictions] = useState([]);
  const [isNeuralLoading, setIsNeuralLoading] = useState(false);
  
  const selectedFeature = features.find(f => f.id === selectedFeatureId);

  // Импорт базы знаний из JSON
  const importKnowledgeBase = (event) => {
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
          
          alert('База знаний успешно загружена из JSON файла!');
          
          // Очищаем введенные значения пользователя
          setUserValues({});
          setSelectedFeatureId(null);
          setInputValue('');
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

  // Обработчик ввода значения
  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };

  // Обработчик задания значения для свойства
  const handleSetValue = () => {
    if (!selectedFeatureId || !inputValue) return;

    const numValue = selectedFeature.type === 'float' 
      ? parseFloat(inputValue) 
      : parseInt(inputValue);

    if (isNaN(numValue)) {
      alert('Введите корректное число');
      return;
    }

    // Проверка на допустимый диапазон
    if (selectedFeature.minimum !== undefined && numValue < selectedFeature.minimum) {
      alert(`Значение не может быть меньше ${selectedFeature.minimum}`);
      return;
    }
    if (selectedFeature.maximum !== undefined && numValue > selectedFeature.maximum) {
      alert(`Значение не может быть больше ${selectedFeature.maximum}`);
      return;
    }

    setUserValues({
      ...userValues,
      [selectedFeatureId]: {
        value: numValue,
        name: selectedFeature.name,
        type: selectedFeature.type
      }
    });

    setInputValue('');
  };

  // Обработчик удаления значения
  const handleRemoveValue = (featureId) => {
    const newValues = { ...userValues };
    delete newValues[featureId];
    setUserValues(newValues);
  };

  // Символ "не принадлежит"
  const getNotInSymbol = () => {
    return '∉';
  };

  // Функция определения жанра (экспертная система)
  const handleDetermineGenre = () => {
    const logs = [];
    const matching = [];

    genres.forEach(genre => {
      let isMatching = true;
      const genreName = genre.name;

      // Проверяем каждое свойство, заданное пользователем
      Object.entries(userValues).forEach(([featureId, userData]) => {
        const featureIdNum = parseInt(featureId);
        const feature = features.find(f => f.id === featureIdNum);
        
        // Проверяем, есть ли это свойство у жанра
        if (!genre.featureIds?.includes(featureIdNum)) {
          logs.push({
            genre: genreName,
            feature: feature?.name || 'Неизвестное свойство',
            value: userData.value,
            range: 'не задано',
            message: `Жанр "${genreName}" исключён, так как свойство "${feature?.name}" не определено для этого жанра`
          });
          isMatching = false;
          return;
        }

        // Получаем значения свойства для этого жанра
        const genreValue = genre.featureValues?.[featureIdNum];
        
        if (!genreValue) {
          logs.push({
            genre: genreName,
            feature: feature?.name,
            value: userData.value,
            range: 'не задано',
            message: `Жанр "${genreName}" исключён, так как для свойства "${feature?.name}" не заданы значения в этом жанре`
          });
          isMatching = false;
          return;
        }

        // Проверяем попадание значения в диапазон
        const userVal = userData.value;
        const inRange = userVal >= genreValue.min && userVal <= genreValue.max;
        
        if (!inRange) {
          logs.push({
            genre: genreName,
            feature: feature?.name,
            value: userVal,
            range: `[${genreValue.min} - ${genreValue.max}]`,
            message: `Жанр "${genreName}" исключён, так как значение свойства "${feature?.name}" = ${userVal} ${getNotInSymbol()} [${genreValue.min} - ${genreValue.max}]`
          });
          isMatching = false;
        }
      });

      if (isMatching) {
        matching.push(genre);
      }
    });

    setMatchingGenres(matching);
    setExclusionLogs(logs);
    setShowResults(true);
  };

const callNeuralNetwork = async () => {
  if (matchingGenres.length < 2) return;
  
  setIsNeuralLoading(true);
  
  try {
    // 1. Средние значения по глобальным диапазонам (чтобы не было 0)
    const means = {};
    const mapping = {
      'Танцевальность': 'danceability',
      'Энергичность': 'energy',
      'Преобладание речи': 'speechiness',
      'Акустичность': 'acousticness',
      'Инструментальность': 'instrumentalness',
      'Громкость': 'loudness',
      'Позитивность': 'valence',
      'Живость': 'liveness',
      'Популярность': 'popularity',
      'Темп': 'tempo'
    };

    features.forEach(f => {
      const eng = mapping[f.name];
      if (eng) {
        means[eng] = (f.minimum + f.maximum) / 2;
      }
    });

    // 2. Собираем только заданные пользователем значения
    const neuralFeatures = {};
    Object.entries(userValues).forEach(([featureId, data]) => {
      const feature = features.find(f => f.id === parseInt(featureId));
      if (feature) {
        const engName = mapping[feature.name];
        if (engName) {
          neuralFeatures[engName] = data.value;
        }
      }
    });

    // 3. Заполняем недостающие признаки средними значениями
    Object.keys(means).forEach(eng => {
      if (!(eng in neuralFeatures)) {
        neuralFeatures[eng] = means[eng];
      }
    });

    console.log('Отправка в нейросеть (с заполненными средними):', neuralFeatures);

    const response = await fetch('http://127.0.0.1:8000/api/predict/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ features: neuralFeatures })
    });

    if (response.ok) {
      const data = await response.json();
      console.log('Ответ нейросети (все жанры):', data);

      if (data.success) {
        const genreMapping = {
          'Классика': 'classical',
          'Джаз': 'jazz',
          'Хип-хоп': 'hip-hop',
          'Поп': 'pop',
          'Рок': 'rock',
          'Электронная': 'electronic'
        };

        const candidateEnglishNames = matchingGenres.map(g => genreMapping[g.name]);

        // Фильтруем только кандидатов
        let candidatePredictions = (data.predictions || [])
          .filter(pred => candidateEnglishNames.includes(pred.genre))
          .map(pred => {
            const russianName = Object.keys(genreMapping).find(
              key => genreMapping[key] === pred.genre
            );
            return {
              ...pred,
              genre: russianName || pred.genre,
              originalGenre: pred.genre
            };
          });

        console.log('Предсказания для кандидатов (до нормализации):', candidatePredictions);

        if (candidatePredictions.length > 0) {
          // Нормализация вероятностей
          const totalProb = candidatePredictions.reduce((sum, p) => sum + p.probability, 0);
          const normalizedPredictions = candidatePredictions.map(p => ({
            ...p,
            probability: totalProb > 0 ? p.probability / totalProb : 0
          }));

          normalizedPredictions.sort((a, b) => b.probability - a.probability);
          setNeuralPredictions(normalizedPredictions);
        } else {
          setNeuralPredictions([]);
        }

        setShowNeuralResults(true);
      }
    } else {
      console.error('Ошибка ответа:', response.status);
      alert('Ошибка при вызове нейросети');
    }
  } catch (error) {
    console.error('Ошибка:', error);
    alert('Не удалось связаться с нейросетью');
  } finally {
    setIsNeuralLoading(false);
  }
};

  const closeResults = () => {
    setShowResults(false);
  };

  const closeNeuralResults = () => {
    setShowNeuralResults(false);
  };

  const formatValue = (value, type) => {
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
          🎵 Классификатор музыкальных композиций
        </span>
        <Link to="/admin" className="btn btn-outline-light">
          Редактор базы знаний
        </Link>
      </nav>

      {/* Три колонки */}
      <div className="row g-0">
        {/* Первая колонка - Список свойств */}
        <div className="col-3 min-vh-100 bg-light border-end">
          <div className="p-3 fw-bold border-bottom bg-white">
            Свойства
          </div>
          {features.map((item) => (
            <div
              key={item.id}
              className={`p-3 border-bottom d-flex justify-content-between align-items-center ${
                selectedFeatureId === item.id ? 'bg-primary text-white' : ''
              }`}
              style={{ cursor: 'pointer' }}
              onClick={() => {
                setSelectedFeatureId(item.id);
                setInputValue('');
              }}
            >
              <span>{item.name}</span>
              {userValues[item.id] && (
                <span className="badge bg-success">✓</span>
              )}
            </div>
          ))}
        </div>

        {/* Вторая колонка - Ввод значения для выбранного свойства */}
        <div className="col-4 min-vh-100 bg-white border-end p-4">
          {selectedFeature ? (
            <div>
              <h4 className="mb-4">{selectedFeature.name}</h4>
              
              <div className="mb-3">
                <label className="form-label text-muted">
                  Допустимый диапазон: [{selectedFeature.minimum} - {selectedFeature.maximum}]
                </label>
                <div className="d-flex gap-2">
                  <input
                    type="number"
                    step={selectedFeature.type === 'float' ? '0.01' : '1'}
                    className="form-control"
                    placeholder="Введите значение"
                    value={inputValue}
                    onChange={handleInputChange}
                  />
                  <button
                    className="btn btn-primary"
                    onClick={handleSetValue}
                    disabled={!inputValue}
                  >
                    Задать
                  </button>
                </div>
              </div>

              {userValues[selectedFeature.id] && (
                <div className="alert alert-success mt-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <span>
                      Текущее значение: {formatValue(
                        userValues[selectedFeature.id].value,
                        selectedFeature.type
                      )}
                    </span>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleRemoveValue(selectedFeature.id)}
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-muted text-center mt-5">
              Выберите свойство из списка слева
            </div>
          )}
        </div>

        {/* Третья колонка - Заданные значения и кнопки */}
        <div className="col-5 min-vh-100 bg-light p-4">
          <h5 className="mb-4">Заданные значения свойств</h5>
          
          {/* Список заданных значений */}
          <div className="mb-4">
            {Object.entries(userValues).length > 0 ? (
              Object.entries(userValues).map(([featureId, data]) => (
                <div key={featureId} className="d-flex justify-content-between align-items-center mb-2 p-2 bg-white rounded border">
                  <span className="fw-bold">{data.name}:</span>
                  <div>
                    <span className="me-3">{formatValue(data.value, data.type)}</span>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleRemoveValue(parseInt(featureId))}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted">Значения не заданы</p>
            )}
          </div>

          {/* Кнопка загрузки базы знаний из JSON */}
          <div className="mb-3">
            <label className="btn btn-outline-secondary btn-lg w-100 mb-2">
              📂 Загрузить базу знаний из JSON
              <input
                type="file"
                accept=".json"
                onChange={importKnowledgeBase}
                style={{ display: 'none' }}
              />
            </label>
          </div>

          {/* Кнопки действий */}
          <div className="d-grid gap-2">
            <button
              className="btn btn-outline-primary btn-lg"
              onClick={() => navigate('/knowledge-base')}
            >
              📚 Посмотреть базу знаний
            </button>
            
            <button
              className="btn btn-success btn-lg"
              onClick={handleDetermineGenre}
              disabled={Object.keys(userValues).length === 0}
            >
              🎯 Определить жанр музыкальной композиции
            </button>
          </div>
        </div>
      </div>

      {/* Модальное окно с результатами экспертной системы */}
      {showResults && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title">Результаты определения жанра</h5>
                <button type="button" className="btn-close btn-close-white" onClick={closeResults}></button>
              </div>
              
              <div className="modal-body">
                <div className="row">
                  {/* Левая колонка - Подходящие жанры */}
                  <div className="col-5 border-end">
                    <h6 className="mb-3 text-success">✅ Подходящие жанры</h6>
                    {matchingGenres.length > 0 ? (
                      <div className="list-group">
                        {matchingGenres.map(genre => (
                          <div key={genre.id} className="list-group-item list-group-item-success">
                            <strong>{genre.name}</strong>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted">Нет подходящих жанров</p>
                    )}
                    
                    {/* Кнопка вызова нейросети (показывается только если 2+ жанров) */}
                    {matchingGenres.length >= 2 && (
                      <div className="mt-3 text-center">
                        <button
                          className="btn btn-info w-100"
                          onClick={callNeuralNetwork}
                          disabled={isNeuralLoading}
                        >
                          {isNeuralLoading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                              Анализ...
                            </>
                          ) : (
                            '🧠 Проверить нейронной сетью'
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Правая колонка - Логи исключений */}
                  <div className="col-7">
                    <h6 className="mb-3 text-danger">❌ Исключённые жанры</h6>
                    {exclusionLogs.length > 0 ? (
                      <div className="list-group">
                        {exclusionLogs.map((log, index) => (
                          <div key={index} className="list-group-item list-group-item-light">
                            <small className="text-danger fw-bold">{log.message}</small>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted">Нет исключений</p>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn btn-primary" onClick={closeResults}>
                  Закрыть
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно с результатами нейросети */}
      {showNeuralResults && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-info text-white">
                <h5 className="modal-title">🧠 Анализ нейросети</h5>
                <button type="button" className="btn-close btn-close-white" onClick={closeNeuralResults}></button>
              </div>
              <div className="modal-body">
                {neuralPredictions.length > 0 ? (
                  <>
                    <p className="text-muted mb-3">
                      Нейросеть проанализировала {matchingGenres.length} кандидатов и выбрала наиболее вероятный жанр:
                    </p>
                    
                    {/* Лучший кандидат */}
                    <div className="alert alert-success mb-4">
                      <h6 className="mb-2">🏆 Наиболее вероятный жанр:</h6>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="h4 mb-0">{neuralPredictions[0].genre}</span>
                        <span className="badge bg-success fs-6">
                          {(neuralPredictions[0].probability * 100)}%
                        </span>
                      </div>
                    </div>
                    
                    {/* Все кандидаты с вероятностями */}
                    <h6 className="mb-2">Все кандидаты:</h6>
                    {neuralPredictions.map((pred, index) => (
                      <div key={index} className="mb-2">
                        <div className="d-flex justify-content-between align-items-center">
                          <span>
                            {index === 0 && '⭐ '}
                            {pred.genre}
                          </span>
                          <span className="badge bg-info">
                            {/* {(pred.probability * 100).toFixed(1)}% */}
                             {(pred.probability * 100)}%
                          </span>
                        </div>
                        <div className="progress mt-1" style={{ height: '6px' }}>
                          <div 
                            className={`progress-bar ${index === 0 ? 'bg-success' : 'bg-info'}`}
                            style={{ width: `${pred.probability * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                    
                  </>
                ) : (
                  <div className="alert alert-warning">
                    <p className="mb-0">
                      ⚠️ Нейросеть не смогла определить жанр среди кандидатов.
                      <br/>
                      <small>Кандидаты: {matchingGenres.map(g => g.name).join(', ')}</small>
                    </p>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeNeuralResults}>
                  Закрыть
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserPage;