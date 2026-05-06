import { useEffect, useState } from 'react';

function EnterFeaturesForGenres({features, genres, setgenres}) {

    const [genresID, setGenresID] = useState(null)
    const [featuresID, setFeaturesID] = useState(null)
    const [minValue, setMinValue] = useState('')
    const [maxValue, setMaxValue] = useState('')
    const [valueType, setValueType] = useState('integer')

    const getFeaturesForSelectedGenre = () => {
        if (!genresID) return []
        const selectedGenre = genres.find(g => g.id === genresID)
        return features.filter(f => selectedGenre?.featureIds.includes(f.id))
    }

    useEffect(() => {

        if (featuresID && genresID) {

            const selectedGenre = genres.find(g => g.id === genresID)
            const genreFeatureValues = selectedGenre?.featureValues || {}
            const savedValue = genreFeatureValues[featuresID]

            if (savedValue) {
                setMinValue(savedValue.min?.toString() || '')
                setMaxValue(savedValue.max?.toString() || '')
                setValueType(savedValue.type || 'integer')
            }
            else {
                setMinValue('')
                setMaxValue('')
                setValueType('integer')
            }

        }

    }, [featuresID, genresID, genres])


    const handleSaveRange = () => {

        if (!genresID || !featuresID) {
            alert('Выберите жанр и свойство')
            return
        }

        const min = parseFloat(minValue)
        const max = parseFloat(maxValue)

        if (isNaN(min) || isNaN(max)) {
            alert('Введите корректные числа')
            return
        }

        if (min > max) {
            alert('Минимальное значение не может быть больше максимального')
            return
        }

        const selectedFeature = features.find(f => f.id === featuresID)

        if (selectedFeature?.minimum !== undefined && min < selectedFeature.minimum) {
            alert(`Минимальное значение не может быть меньше ${selectedFeature.minimum}`)
            return
        }

        if (selectedFeature?.maximum !== undefined && max > selectedFeature.maximum) {
            alert(`Максимальное значение не может быть больше ${selectedFeature.maximum}`)
            return
        }

        setgenres(genres.map(genre => {

            if (genre.id === genresID) {

                return {
                    ...genre,
                    featureValues: {
                        ...genre.featureValues,
                        [featuresID]: { min, max, type: valueType }
                    }
                }

            }

            return genre

        }))

        alert('Значения сохранены для этого жанра!')
    }


    const handleDeleteValue = () => {

        if (!genresID || !featuresID) return

        setgenres(genres.map(genre => {

            if (genre.id === genresID) {

                const { [featuresID]: deleted, ...restFeatureValues } = genre.featureValues || {}

                return {
                    ...genre,
                    featureValues: restFeatureValues
                }

            }

            return genre

        }))

        setMinValue('')
        setMaxValue('')
        setValueType('integer')
    }


    const hasSavedValue = (featureId) => {

        if (!genresID) return false

        const selectedGenre = genres.find(g => g.id === genresID)

        return !!selectedGenre?.featureValues?.[featureId]
    }


    const getSavedValue = (featureId) => {

        if (!genresID) return null

        const selectedGenre = genres.find(g => g.id === genresID)

        return selectedGenre?.featureValues?.[featureId]
    }


    const featuresForSelectedGenre = getFeaturesForSelectedGenre()


    return (

        <>

            {/* ЖАНРЫ */}

            <div className='col-2 min-vh-100 bg-light border-end'>

                <div className='p-2 fw-bold border-bottom'>
                    Жанры музыки
                </div>

                {genres.map((item) => (

                    <div
                        key={item.id}
                        className={`p-2 border-bottom d-flex justify-content-between align-items-center ${genresID === item.id ? 'bg-primary text-white' : ''}`}
                        style={{cursor:'pointer'}}
                        onClick={() => {
                            setGenresID(item.id)
                            setFeaturesID(null)
                        }}
                    >

                        <span>{item.name}</span>

                        {item.featureIds?.length > 0 && (
                            <span className="badge bg-secondary">
                                {item.featureIds.length}
                            </span>
                        )}

                    </div>

                ))}

            </div>


            {/* СВОЙСТВА */}

            <div className='col-2 min-vh-100 bg-light border-end'>

                <div className='p-2 fw-bold border-bottom'>
                    Свойства жанра
                </div>

                {genresID ? (

                    featuresForSelectedGenre.length > 0 ? (

                        featuresForSelectedGenre.map((item) => (

                            <div
                                key={item.id}
                                className={`p-2 border-bottom d-flex justify-content-between align-items-center ${featuresID === item.id ? 'bg-primary text-white' : ''}`}
                                style={{cursor:'pointer'}}
                                onClick={() => setFeaturesID(item.id)}
                            >

                                <span>{item.name}</span>

                                <div>

                                    {hasSavedValue(item.id) && (
                                        <span className="badge bg-success me-1">✓</span>
                                    )}

                                    {item.minimum !== undefined && item.maximum !== undefined && (
                                        <small className="text-muted">
                                            [{item.minimum}-{item.maximum}]
                                        </small>
                                    )}

                                </div>

                            </div>

                        ))

                    ) : (

                        <div className="p-2 text-muted">
                            Нет свойств
                        </div>

                    )

                ) : (

                    <div className="p-2 text-muted">
                        Выберите жанр
                    </div>

                )}

            </div>


            {/* ПАНЕЛЬ */}

            <div className='col-5 min-vh-100 p-3'>

                {genresID && featuresID ? (

                    <div className='card p-3'>

                        <h5 className='mb-3'>

                            Жанр: {genres.find(g => g.id === genresID)?.name}
                            <br/>
                            Свойство: {features.find(f => f.id === featuresID)?.name}

                        </h5>

                        <div className='mb-3'>

                            <label className='form-label'>
                                Тип значения
                            </label>

                            <select
                                className='form-select'
                                value={valueType}
                                onChange={(e) => setValueType(e.target.value)}
                            >

                                <option value='integer'>Целое число</option>
                                <option value='float'>Вещественное число</option>

                            </select>

                        </div>


                        <div className='row'>

                            <div className='col-5'>

                                <label className='form-label'>Минимум</label>

                                <input
                                    type='number'
                                    step={valueType === 'float' ? '0.1' : '1'}
                                    className='form-control'
                                    value={minValue}
                                    onChange={(e) => setMinValue(e.target.value)}
                                />

                            </div>


                            <div className='col-5'>

                                <label className='form-label'>Максимум</label>

                                <input
                                    type='number'
                                    step={valueType === 'float' ? '0.01' : '1'}
                                    className='form-control'
                                    value={maxValue}
                                    onChange={(e) => setMaxValue(e.target.value)}
                                />

                            </div>


                            <div className='col-2 d-flex align-items-end'>

                                <button
                                    className='btn btn-primary w-100'
                                    onClick={handleSaveRange}
                                >
                                    OK
                                </button>

                            </div>

                        </div>


                        {hasSavedValue(featuresID) && (

                            <div className='alert alert-success mt-3 d-flex justify-content-between'>

                                <div>

                                    От {getSavedValue(featuresID)?.min} до {getSavedValue(featuresID)?.max}

                                </div>

                                <button
                                    className='btn btn-danger btn-sm'
                                    onClick={handleDeleteValue}
                                >
                                    Удалить
                                </button>

                            </div>

                        )}

                    </div>

                ) : (

                    <div className='text-muted'>

                        {!genresID && 'Выберите жанр'}

                        {genresID && !featuresID && 'Выберите свойство'}

                    </div>

                )}

            </div>

        </>
    )
}

export default EnterFeaturesForGenres