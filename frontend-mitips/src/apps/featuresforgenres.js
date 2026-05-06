import { useState } from 'react';

function FeaturesForGenres({genres, setgenres, features}) {

    const [genresID, setGenresID] = useState(null)

    const handleSelectAll = (checked) => {

        if (!genresID) return

        setgenres(genres.map(genre =>
            genre.id === genresID
                ? {
                    ...genre,
                    featureIds: checked ? features.map(f => f.id) : []
                }
                : genre
        ))
    }

    const handleFeatureSelect = (featureId, checked) => {

        if (!genresID) return

        setgenres(genres.map(genre => {

            if (genre.id === genresID) {

                if (checked) {

                    return {
                        ...genre,
                        featureIds: [...new Set([...genre.featureIds, featureId])]
                    }

                }
                else {

                    return {
                        ...genre,
                        featureIds: genre.featureIds.filter(id => id !== featureId)
                    }

                }

            }

            return genre

        }))
    }

    const isFeatureSelected = (featureId) => {

        if (!genresID) return false

        const currentGenre = genres.find(g => g.id === genresID)

        return currentGenre?.featureIds.includes(featureId) || false
    }

    const isAllSelected = () => {

        if (!genresID || features.length === 0) return false

        const currentGenre = genres.find(g => g.id === genresID)

        return currentGenre?.featureIds.length === features.length
    }


    return (

        <>

            {/* ЖАНРЫ */}

            <div className='col-3 min-vh-100 p-0 border-end bg-light'>

                <div className='p-2 fw-bold border-bottom'>
                    Жанры музыки
                </div>

                {genres.map((item) => (

                    <div
                        key={item.id}
                        className={`p-2 d-flex justify-content-between align-items-center border-bottom ${genresID === item.id ? 'bg-primary text-white' : ''}`}
                        style={{cursor:'pointer'}}
                        onClick={() => setGenresID(item.id)}
                    >

                        <span>{item.name}</span>

                        {item.featureIds.length > 0 && (
                            <span className="badge bg-secondary">
                                {item.featureIds.length}
                            </span>
                        )}

                    </div>

                ))}

            </div>


            {/* СВОЙСТВА */}

            <div className='col-6 min-vh-100 p-0 bg-white'>

                {genresID ? (

                    <div className='p-3'>

                        <h4 className='mb-4'>
                            Настройка свойств для жанра:
                            <br/>
                            <strong>{genres.find(g => g.id === genresID)?.name}</strong>
                        </h4>


                        <div className='d-flex justify-content-between align-items-center mb-3 p-2 border rounded bg-light'>

                            <span>Выбрать все свойства</span>

                            <input
                                type='checkbox'
                                className="form-check-input"
                                checked={isAllSelected()}
                                onChange={(e) => handleSelectAll(e.target.checked)}
                            />

                        </div>


                        <hr/>


                        {features.map((item) => (

                            <div
                                key={item.id}
                                className='d-flex justify-content-between align-items-center p-2 border-bottom'
                            >

                                <span>{item.name}</span>

                                <input
                                    type='checkbox'
                                    className="form-check-input"
                                    checked={isFeatureSelected(item.id)}
                                    onChange={(e) => handleFeatureSelect(item.id, e.target.checked)}
                                />

                            </div>

                        ))}


                        {features.length === 0 && (
                            <p className="text-muted mt-3">
                                Сначала создайте свойства на шаге 1
                            </p>
                        )}

                    </div>

                ) : (

                    <div className='p-3 text-muted'>
                        Выберите жанр слева
                    </div>

                )}

            </div>

        </>

    )

}

export default FeaturesForGenres