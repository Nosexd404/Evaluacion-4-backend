from rest_framework import viewsets, generics, mixins
from .models import Plataforma, Desarrolladora, Videojuego
from .serializers import (PlataformaSerializer, DesarrolladoraSerializer,VideojuegoSerializer)

class PlataformaViewSet(viewsets.ModelViewSet):
    queryset = Plataforma.objects.all().order_by('nombre')
    serializer_class = PlataformaSerializer

class VideojuegoListaCrear(generics.ListCreateAPIView):
    """GET /api/videojuegos/  (listar)   POST /api/videojuegos/  (crear)"""
    serializer_class = VideojuegoSerializer

    def get_queryset(self):
        juegos = Videojuego.objects.all().order_by('titulo')
        # Búsqueda: /api/videojuegos/?buscar=mario
        # El ORM arma la consulta parametrizada, así se evita la inyección SQL.
        buscar = self.request.query_params.get('buscar')
        if buscar:
            juegos = juegos.filter(titulo__icontains=buscar)
        return juegos


class VideojuegoDetalle(generics.RetrieveUpdateDestroyAPIView):
    """GET, PUT, PATCH y DELETE de /api/videojuegos/<id>/"""
    queryset = Videojuego.objects.all()
    serializer_class = VideojuegoSerializer

class DesarrolladoraLista(mixins.ListModelMixin,
                          mixins.CreateModelMixin,
                          generics.GenericAPIView):
    queryset = Desarrolladora.objects.all().order_by('nombre')
    serializer_class = DesarrolladoraSerializer

    def get(self, request, *args, **kwargs):
        return self.list(request, *args, **kwargs)

    def post(self, request, *args, **kwargs):
        return self.create(request, *args, **kwargs)


class DesarrolladoraDetalle(mixins.RetrieveModelMixin,
                            mixins.UpdateModelMixin,
                            mixins.DestroyModelMixin,
                            generics.GenericAPIView):
    queryset = Desarrolladora.objects.all()
    serializer_class = DesarrolladoraSerializer

    def get(self, request, *args, **kwargs):
        return self.retrieve(request, *args, **kwargs)

    def put(self, request, *args, **kwargs):
        return self.update(request, *args, **kwargs)

    def patch(self, request, *args, **kwargs):
        return self.partial_update(request, *args, **kwargs)

    def delete(self, request, *args, **kwargs):
        return self.destroy(request, *args, **kwargs)
