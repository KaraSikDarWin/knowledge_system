from django.urls import path
from . import views

urlpatterns = [
    path('health/', views.health_check, name='health'),
    path('predict/', views.predict_genre, name='predict'),
    path('model-info/', views.get_model_info, name='model-info'),
]