import pandas as pd
import json
import os

# Пути
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, 'dataset.csv')  # или spotify_processed.csv
FEATURES_JSON = os.path.join(BASE_DIR, 'knowledge_base.json')  # путь к вашему JSON
OUTPUT_PATH = os.path.join(BASE_DIR, 'filtered_dataset.csv')

# Загружаем датасет
print("Загрузка датасета...")
df = pd.read_csv(DATASET_PATH)

# Загружаем признаки с диапазонами из базы знаний
with open(FEATURES_JSON, 'r', encoding='utf-8') as f:
    kb = json.load(f)
features = kb['features']

# Маппинг русских названий признаков на английские (как в датасете)
mapping = {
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
}
# Дополнительные признаки, которые могут отсутствовать в вашем JSON
extra_features = ['key', 'mode', 'duration_ms']  # они не заданы в вашем JSON, их оставляем без фильтрации

# Создаём словарь с минимальными/максимальными значениями для каждого английского признака
limits = {}
for f in features:
    if f['name'] in mapping:
        eng_name = mapping[f['name']]
        min_val = f['minimum']
        max_val = f['maximum']
        # Если min или max None, то фильтрация не применяется (все значения допустимы)
        limits[eng_name] = (min_val, max_val)

print("Применяемые ограничения:")
for eng, (mn, mx) in limits.items():
    print(f"  {eng}: {mn} - {mx}")

# Фильтруем
initial_count = len(df)
print(f"Исходное количество записей: {initial_count}")

mask = pd.Series([True] * initial_count)
for col, (min_val, max_val) in limits.items():
    if col in df.columns:
        if min_val is not None:
            mask &= (df[col] >= min_val)
        if max_val is not None:
            mask &= (df[col] <= max_val)
    else:
        print(f"Внимание: колонка {col} отсутствует в датасете")

df_filtered = df[mask]
print(f"После фильтрации по диапазонам: {len(df_filtered)} записей")

# Дополнительно оставляем только нужные жанры (ваши 6)
selected_genres = ['classical', 'jazz', 'hip-hop', 'rock', 'electronic', 'pop']
if 'track_genre' in df_filtered.columns:
    df_filtered = df_filtered[df_filtered['track_genre'].isin(selected_genres)]
    print(f"После фильтрации по жанрам {selected_genres}: {len(df_filtered)} записей")
else:
    print("Колонка track_genre отсутствует")

# Сохраняем
df_filtered.to_csv(OUTPUT_PATH, index=False)
print(f"Фильтрованный датасет сохранён в {OUTPUT_PATH}")