import { useEffect, useState } from 'react';

function FullKnowledge({features, genres}) {

    const saveToLocalStorage = () => {
        const data = {
            features,
            genres
        };
        localStorage.setItem('musicKnowledgeBase', JSON.stringify(data));
        alert('База знаний сохранена!');
    };

    const checkFeaturesCompleteness = () => {
        const incompleteFeatures = [];

        features.forEach(feature => {
            if (feature.minimum === undefined || feature.maximum === undefined) {
                incompleteFeatures.push({
                    type: 'feature',
                    id: feature.id,
                    name: feature.name,
                    issue: 'Не заданы возможные значения (минимум/максимум)'
                });
            }
        });

        return incompleteFeatures;
    };

    const checkGenresCompleteness = () => {
        const incompleteGenres = [];

        genres.forEach(genre => {

            if (!genre.featureIds || genre.featureIds.length === 0) {
                incompleteGenres.push({
                    type: 'genre',
                    id: genre.id,
                    name: genre.name,
                    issue: 'Не выбраны свойства для жанра'
                });
                return;
            }

            genre.featureIds.forEach(featureId => {
                const hasValue = genre.featureValues && genre.featureValues[featureId];

                if (!hasValue) {
                    const feature = features.find(f => f.id === featureId);

                    incompleteGenres.push({
                        type: 'genre-feature',
                        genreId: genre.id,
                        genreName: genre.name,
                        featureId: featureId,
                        featureName: feature?.name || 'Неизвестное свойство',
                        issue: 'Не заданы значения для свойства'
                    });
                }
            });
        });

        return incompleteGenres;
    };

    const getIncompleteItems = () => {
        const incompleteFeatures = checkFeaturesCompleteness();
        const incompleteGenres = checkGenresCompleteness();
        return [...incompleteFeatures, ...incompleteGenres];
    };

    const incompleteItems = getIncompleteItems();
    const isComplete = incompleteItems.length === 0;

    return (

        <div className='col-9 min-vh-100 bg-light p-4'>

            <div className="card shadow-sm">

                <div className="card-body">

                    <div className='d-flex justify-content-between align-items-center mb-4'>

                        <h3 className="fw-bold">
                            Проверка полноты базы знаний
                        </h3>

                        {isComplete && (
                            <button
                                className='btn btn-success'
                                onClick={saveToLocalStorage}
                            >
                                💾 Сохранить базу знаний
                            </button>
                        )}

                    </div>

                    {isComplete ? (
                        <div className='alert alert-success'>
                            <h5 className="mb-1">✅ Все поля заполнены!</h5>
                            <p className="mb-0">База знаний готова к сохранению.</p>
                        </div>
                    ) : (
                        <div className='alert alert-warning'>
                            <h5 className="mb-1">⚠️ Обнаружены незаполненные поля</h5>
                            <p className="mb-0">Всего проблем: <b>{incompleteItems.length}</b></p>
                        </div>
                    )}

                    <div className='mt-4'>

                        {incompleteItems.map((item, index) => (

                            <div key={index} className='card mb-3 shadow-sm border-0'>

                                <div className='card-body'>

                                    {item.type === 'feature' && (
                                        <>
                                            <h6 className='card-title text-danger fw-semibold'>
                                                Свойство: {item.name}
                                            </h6>

                                            <p className='card-text mb-1'>
                                                ⚠️ {item.issue}
                                            </p>

                                            <small className='text-muted'>
                                                Перейдите на шаг "Возможные значения" чтобы задать минимум и максимум
                                            </small>
                                        </>
                                    )}

                                    {item.type === 'genre' && (
                                        <>
                                            <h6 className='card-title text-warning fw-semibold'>
                                                Жанр: {item.name}
                                            </h6>

                                            <p className='card-text mb-1'>
                                                ⚠️ {item.issue}
                                            </p>

                                            <small className='text-muted'>
                                                Перейдите на шаг "Описание свойств жанра" чтобы выбрать свойства
                                            </small>
                                        </>
                                    )}

                                    {item.type === 'genre-feature' && (
                                        <>
                                            <h6 className='card-title text-info fw-semibold'>
                                                Жанр: {item.genreName} → Свойство: {item.featureName}
                                            </h6>

                                            <p className='card-text mb-1'>
                                                ⚠️ {item.issue}
                                            </p>

                                            <small className='text-muted'>
                                                Перейдите на шаг "Значения для жанра" чтобы задать значения
                                            </small>
                                        </>
                                    )}

                                </div>

                            </div>

                        ))}

                    </div>

                    {!isComplete && (

                        <div className='mt-4'>

                            <h6 className="mb-3 fw-semibold">
                                📊 Статистика
                            </h6>

                            <ul className="list-group">

                                <li className="list-group-item d-flex justify-content-between">
                                    <span>Всего свойств</span>
                                    <span className="badge bg-primary">{features.length}</span>
                                </li>

                                <li className="list-group-item d-flex justify-content-between">
                                    <span>Свойств без возможных значений</span>
                                    <span className="badge bg-danger">{checkFeaturesCompleteness().length}</span>
                                </li>

                                <li className="list-group-item d-flex justify-content-between">
                                    <span>Всего жанров</span>
                                    <span className="badge bg-primary">{genres.length}</span>
                                </li>

                                <li className="list-group-item d-flex justify-content-between">
                                    <span>Жанров без свойств</span>
                                    <span className="badge bg-warning text-dark">
                                        {genres.filter(g => !g.featureIds || g.featureIds.length === 0).length}
                                    </span>
                                </li>

                                <li className="list-group-item d-flex justify-content-between">
                                    <span>Незаполненных значений свойств</span>
                                    <span className="badge bg-info">
                                        {checkGenresCompleteness().length}
                                    </span>
                                </li>

                            </ul>

                        </div>

                    )}

                </div>

            </div>

        </div>
    )

}

export default FullKnowledge