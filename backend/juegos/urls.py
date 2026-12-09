from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('plataformas', views.PlataformaViewSet)

urlpatterns = [
    path('', include(router.urls)),
    # Generics
    path('videojuegos/', views.VideojuegoListaCrear.as_view()),
    path('videojuegos/<int:pk>/', views.VideojuegoDetalle.as_view()),
    # Mixins
    path('desarrolladoras/', views.DesarrolladoraLista.as_view()),
    path('desarrolladoras/<int:pk>/', views.DesarrolladoraDetalle.as_view()),
]
