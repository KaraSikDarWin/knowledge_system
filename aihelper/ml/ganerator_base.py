import numpy as np
import pandas as pd
import json
import os

with open('knowledge_base.json', 'r', encoding='utf-8') as f:
    kb = json.load(f)

features = kb['features']
genres = kb['genres']

eng_mapping = {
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

genre_eng_mapping = {
    'Классика': 'classical',
    'Джаз': 'jazz',
    'Хип-хоп': 'hip-hop',
    'Рок': 'rock',
    'Электронная': 'electronic',
    'Поп': 'pop'
}

# Глобальные диапазоны
global_ranges = {}
feature_types = {}

for f in features:
    if f['name'] in eng_mapping:
        eng = eng_mapping[f['name']]
        global_ranges[eng] = (f['minimum'], f['maximum'])
        feature_types[eng] = f['type']

# Диапазоны жанров (как раньше)
genre_ranges = {}
for genre in genres:
    gname = genre_eng_mapping[genre['name']]
    ranges = {}
    for fid, val in genre['featureValues'].items():
        feature = next(x for x in features if x['id'] == int(fid))
        eng = eng_mapping[feature['name']]
        ranges[eng] = (val['min'], val['max'])
    genre_ranges[gname] = ranges

# ==================== ИЗМЕНЕНИЯ ЗДЕСЬ ====================
N = 8000                    # можно 5000–10000, не критично
OVERLAP_FACTOR = 0.28       # ← главный параметр (0.20 = слабо, 0.35 = сильно)

data = []

for genre, genre_specific_ranges in genre_ranges.items():
    for _ in range(N):
        row = {"track_genre": genre}

        for feat, (global_min, global_max) in global_ranges.items():
            if feat in genre_specific_ranges:
                g_min, g_max = genre_specific_ranges[feat]
                mean = (g_min + g_max) / 2
                # Используем ширину ГЛОБАЛЬНОГО диапазона → больше пересечений
                std = (global_max - global_min) * OVERLAP_FACTOR
            else:
                mean = (global_min + global_max) / 2
                std = (global_max - global_min) * OVERLAP_FACTOR

            value = np.random.normal(mean, std)
            # Клипаем только по глобальным границам — разрешаем пересечения
            value = np.clip(value, global_min, global_max)

            if feature_types[feat] == "integer":
                value = int(round(value))
            else:
                value = float(round(value, 5))

            row[feat] = value

        data.append(row)

df = pd.DataFrame(data)
cols = [
    'track_genre', 'danceability', 'energy', 'speechiness', 'acousticness',
    'instrumentalness', 'loudness', 'valence', 'liveness',
    'popularity', 'tempo'
]
df = df[cols]

df.to_csv("synthetic_dataset.csv", index=False)

print("✅ Датасет создан:", len(df))
print(df['track_genre'].value_counts())
print("\nПример строк:")
print(df.head(3))