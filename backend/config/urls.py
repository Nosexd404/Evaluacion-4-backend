from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('admin/', admin.site.urls),
    # Login JWT: se envía usuario y contraseña y devuelve los tokens
    path('api/token/', TokenObtainPairView.as_view()),
    path('api/token/refresh/', TokenRefreshView.as_view()),
    # Rutas de nuestra API
    path('api/', include('juegos.urls')),
]

# Para poder ver las imágenes subidas mientras se desarrolla
urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
