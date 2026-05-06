import { useEffect, useState } from 'react';

function PossibleValues({ features, setFeatures }) {

    const [minValue, setMinValue] = useState('')
    const [maxValue, setMaxValue] = useState('')
    const [valueType, setValueType] = useState('integer')
    const [featuresID, setFeaturesID] = useState(null)

    const selectedFeature = features.find(f => f.id === featuresID)

    const handleSaveRange = () => {

        if (!selectedFeature) return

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

        setFeatures(features.map(f =>
            f.id === featuresID
                ? { ...f, minimum: min, maximum: max, type: valueType }
                : f
        ))

        alert('Диапазон сохранен!')
    }


    const handleDeleteRange = () => {

        setFeatures(features.map(f =>
            f.id === featuresID
                ? { ...f, minimum: undefined, maximum: undefined, type: undefined }
                : f
        ))

        setMinValue('')
        setMaxValue('')
    }


    useEffect(() => {

        if (featuresID) {

            const feature = features.find(f => f.id === featuresID)

            setMinValue(feature?.minimum?.toString() || '')
            setMaxValue(feature?.maximum?.toString() || '')

        }

    }, [featuresID, features])


    return (

        <>

            {/* СПИСОК СВОЙСТВ */}

            <div className='col-3 min-vh-100 p-0 border-end bg-light'>

                <div className='p-2 fw-bold border-bottom'>
                    Свойства
                </div>

                {features.map((item) => (

                    <div
                        key={item.id}
                        className={`p-2 border-bottom d-flex justify-content-between align-items-center ${featuresID === item.id ? 'bg-primary text-white' : ''}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setFeaturesID(item.id)}
                    >

                        <span>{item.name}</span>

                        {item.minimum !== undefined && item.maximum !== undefined && (
                            <small className="text-muted">
                                [{item.minimum} - {item.maximum}]
                            </small>
                        )}

                    </div>

                ))}

            </div>


            {/* ПАНЕЛЬ НАСТРОЙКИ */}

            <div className='col-6 min-vh-100 p-0 bg-white'>

                {featuresID ? (

                    <div className='p-3'>

                        <h4 className="mb-4">
                            {selectedFeature?.name}
                        </h4>


                        <div className='card p-3 mb-3'>

                            <h5 className="mb-3">
                                Задать возможные значения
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

                                    <option value='integer'>
                                        Целое число
                                    </option>

                                    <option value='float'>
                                        Вещественное число
                                    </option>

                                </select>

                            </div>


                            <div className='row'>

                                <div className='col-5'>

                                    <label className='form-label'>
                                        Минимум
                                    </label>

                                    <input
                                        type='number'
                                        step={valueType === 'float' ? '0.01' : '1'}
                                        className='form-control'
                                        value={minValue}
                                        onChange={(e) => setMinValue(e.target.value)}
                                    />

                                </div>


                                <div className='col-5'>

                                    <label className='form-label'>
                                        Максимум
                                    </label>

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

                        </div>


                        {selectedFeature?.minimum !== undefined && selectedFeature?.maximum !== undefined ? (

                            <div className='alert alert-success d-flex justify-content-between align-items-center'>

                                <div>

                                    <strong>Диапазон:</strong>

                                    {' '}
                                    {selectedFeature.minimum}
                                    —
                                    {selectedFeature.maximum}

                                    <br />

                                    <small>

                                        Тип:
                                        {' '}
                                        {selectedFeature.type === 'integer'
                                            ? 'Целые числа'
                                            : 'Вещественные числа'}

                                    </small>

                                </div>

                                <button
                                    className='btn btn-danger btn-sm'
                                    onClick={handleDeleteRange}
                                >
                                    Удалить
                                </button>

                            </div>

                        ) : (

                            <div className='alert alert-info'>
                                Для этого свойства диапазон не задан
                            </div>

                        )}

                    </div>

                ) : (

                    <div className='p-3 text-muted'>
                        Выберите свойство слева
                    </div>

                )}

            </div>

        </>

    )

}

export default PossibleValues