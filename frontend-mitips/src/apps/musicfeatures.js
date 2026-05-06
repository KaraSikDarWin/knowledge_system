import { useState } from 'react';

function MusicFeatures({features, setfeatures}) {

    const [formData, setFormData] = useState("")
    const [editingId, setEditingId] = useState(null)
    const [editValue, setEditValue] = useState("")

    const handleInputChange = (e) => {
        setFormData(e.target.value)
    }

    const handleAddFeature = () => {

        if (formData.trim() !== '') {

            const newId = Math.max(...features.map(f => f.id), 0) + 1

            setfeatures([
                ...features,
                {
                    id: newId,
                    name: formData,
                    minimum: null,
                    maximum: null
                }
            ])

            setFormData('')

        } else {

            alert('Введите название свойства!')

        }

    }


    const handleDelete = (id) => {
        setfeatures(features.filter(item => item.id !== id))
    }


    const handleEdit = (item) => {
        setEditingId(item.id)
        setEditValue(item.name)
    }


    const handleSave = (id) => {

        setfeatures(features.map(item =>
            item.id === id
                ? { ...item, name: editValue }
                : item
        ))

        setEditingId(null)
        setEditValue('')

    }


    const handleCancel = () => {

        setEditingId(null)
        setEditValue('')

    }


    return (

        <>

            {/* СПИСОК СВОЙСТВ */}

            <div className='container-fluid border rounded p-2 bg-light'>

                {features.map((item) => (

                    <div
                        key={item.id}
                        className='d-flex justify-content-between align-items-center border-bottom py-2'
                    >

                        {editingId === item.id ? (

                            <>
                                <input
                                    type='text'
                                    value={editValue}
                                    onChange={(e) => setEditValue(e.target.value)}
                                    className="form-control me-2"
                                />

                                <div className="d-flex">

                                    <button
                                        className="btn btn-success btn-sm me-2"
                                        onClick={() => handleSave(item.id)}
                                    >
                                        Сохранить
                                    </button>

                                    <button
                                        className="btn btn-secondary btn-sm"
                                        onClick={handleCancel}
                                    >
                                        Отмена
                                    </button>

                                </div>
                            </>

                        ) : (

                            <>
                                <span className="fw-medium">
                                    {item.name}
                                </span>

                                <div>

                                    <button
                                        className="btn btn-outline-warning btn-sm me-2"
                                        onClick={() => handleEdit(item)}
                                    >
                                        Изменить
                                    </button>

                                    <button
                                        className="btn btn-outline-danger btn-sm"
                                        onClick={() => handleDelete(item.id)}
                                    >
                                        Удалить
                                    </button>

                                </div>

                            </>

                        )}

                    </div>

                ))}

            </div>


            {/* ФОРМА ДОБАВЛЕНИЯ */}

            <div className='container-fluid mt-3'>

                <div className='card p-3'>

                    <input
                        type='text'
                        placeholder='Введите название свойства'
                        value={formData}
                        onChange={handleInputChange}
                        className="form-control mb-3"
                    />

                    <button
                        className="btn btn-primary w-100"
                        onClick={handleAddFeature}
                    >
                        Добавить свойство
                    </button>

                </div>

            </div>

        </>

    )

}

export default MusicFeatures