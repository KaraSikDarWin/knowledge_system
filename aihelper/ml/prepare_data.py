# ml/prepare_data.py
import pandas as pd
import numpy as np
import os

def prepare_spotify_data():
    """
    Подготовка данных Spotify для обучения
    """
    base_dir = os.path.dirname(os.path.abspath(__file__))
    input_file = os.path.join(base_dir, 'dataset.csv')
    output_file = os.path.join(base_dir, 'spotify_processed.csv')
    
    print(f"Загрузка данных из {input_file}...")
    
    # Проверяем существование файла
    if not os.path.exists(input_file):
        print(f"❌ Файл {input_file} не найден!")
        return False
    
    # Загрузка данных
    df = pd.read_csv(input_file)
    print(f"✅ Загружено {len(df)} строк")
    print(f"Колонки в датасете: {df.columns.tolist()}")
    
    # Выбираем нужные колонки (с учетом возможных названий)
    column_mapping = {
        'track_id': 'track_id',
        'track_name': 'track_name',
        'artists': 'artists',
        'track_genre': 'track_genre',
        'danceability': 'danceability',
        'energy': 'energy',
        'key': 'key',
        'loudness': 'loudness',
        'mode': 'mode',
        'speechiness': 'speechiness',
        'acousticness': 'acousticness',
        'instrumentalness': 'instrumentalness',
        'liveness': 'liveness',
        'valence': 'valence',
        'tempo': 'tempo',
        'duration_ms': 'duration_ms',
        'popularity': 'popularity'
    }
    
    # Проверяем какие колонки есть в датасете
    available_columns = []
    for col in column_mapping.values():
        if col in df.columns:
            available_columns.append(col)
    
    print(f"Доступные колонки: {available_columns}")
    
    # Базовые колонки для сохранения
    keep_columns = ['track_id', 'track_name', 'artists', 'track_genre'] + [
        col for col in available_columns 
        if col not in ['track_id', 'track_name', 'artists', 'track_genre']
    ]
    
    # Фильтруем датафрейм
    df = df[keep_columns].copy()
    
    # Удаляем дубликаты
    initial_count = len(df)
    df = df.drop_duplicates(subset=['track_id'])
    print(f"Удалено дубликатов: {initial_count - len(df)}")
    
    # Удаляем строки с пропущенными значениями
    initial_count = len(df)
    df = df.dropna()
    print(f"Удалено строк с пропусками: {initial_count - len(df)}")
    
    # Фильтруем жанры с малым количеством треков (оставляем только те, у которых >= 100 треков)
    genre_counts = df['track_genre'].value_counts()
    valid_genres = genre_counts[genre_counts >= 100].index
    df_filtered = df[df['track_genre'].isin(valid_genres)]
    
    print(f"\n📊 Статистика после фильтрации:")
    print(f"   Всего треков: {len(df_filtered)}")
    print(f"   Жанров: {df_filtered['track_genre'].nunique()}")
    print(f"   Признаков: {len(df_filtered.columns) - 4}")  # минус 4 текстовые колонки
    
    print("\n📈 Распределение по жанрам:")
    for genre, count in df_filtered['track_genre'].value_counts().head(10).items():
        print(f"   {genre}: {count}")
    
    # Сохраняем обработанные данные
    df_filtered.to_csv(output_file, index=False)
    print(f"\n✅ Обработанные данные сохранены в {output_file}")
    
    return True

if __name__ == "__main__":
    prepare_spotify_data()