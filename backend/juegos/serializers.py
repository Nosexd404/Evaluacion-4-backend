# Serializers: transforman los modelos a JSON (y JSON a modelos).
from rest_framework import serializers
from .models import Plataforma, Desarrolladora, Videojuego

class PlataformaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Plataforma
        fields = ['id', 'nombre', 'tipo', 'fabricante', 'imagen']

class DesarrolladoraSerializer(serializers.ModelSerializer):
    class Meta:
        model = Desarrolladora
        fields = ['id', 'nombre', 'pais', 'anio_fundacion', 'imagen']

class VideojuegoSerializer(serializers.ModelSerializer):
    # Campos solo de lectura para mostrar nombres en vez de solo IDs
    desarrolladora_nombre = serializers.CharField(source='desarrolladora.nombre',read_only=True)
    plataformas_nombres = serializers.StringRelatedField(source='plataformas',many=True, read_only=True)

    class Meta:
        model = Videojuego
        fields = ['id', 'titulo', 'genero', 'fecha_lanzamiento', 'precio',
                  'disponibilidad', 'desarrolladora', 'desarrolladora_nombre',
                  'plataformas', 'plataformas_nombres', 'imagen']

    # Validación de un solo campo: validate_<campo>
    def validate_genero(self, valor):
        if len(valor.strip()) < 3:
            raise serializers.ValidationError('El género debe tener al menos 3 letras.')
        return valor.strip().capitalize()

    def validate(self, data):
        disponibilidad = data.get('disponibilidad',getattr(self.instance, 'disponibilidad', None))
        plataformas = data.get('plataformas')
        if plataformas is None and self.instance:
            plataformas = list(self.instance.plataformas.all())
        cantidad = len(plataformas or [])

        if disponibilidad == 'EXCLUSIVO_TOTAL' and cantidad != 1:
            raise serializers.ValidationError(
                {'plataformas': 'Un exclusivo total debe estar en 1 sola plataforma.'})
        if disponibilidad == 'MULTIPLATAFORMA' and cantidad < 2:
            raise serializers.ValidationError(
                {'plataformas': 'Un juego multiplataforma necesita al menos 2 plataformas.'})
        return data
