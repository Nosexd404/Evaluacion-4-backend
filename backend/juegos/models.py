from django.db import models
from django.core.validators import FileExtensionValidator
from .validators import (
    validar_no_solo_numeros, validar_precio, validar_fecha_no_futura,
    validar_anio_fundacion, validar_tamano_imagen,
)

# Extensiones de imagen permitidas
EXTENSIONES = FileExtensionValidator(['jpg', 'jpeg', 'png', 'webp'])


class Plataforma(models.Model):
    TIPOS = [
        ('DISPOSITIVO', 'Por dispositivo (hardware)'),
        ('DISTRIBUCION', 'Por distribución digital (tienda)'),
        ('SERVICIO', 'Por servicio y nube'),
    ]

    nombre = models.CharField(max_length=100, unique=True,validators=[validar_no_solo_numeros])
    tipo = models.CharField(max_length=20, choices=TIPOS)
    fabricante = models.CharField(max_length=100)
    imagen = models.ImageField(upload_to='plataformas/', blank=True, null=True,validators=[EXTENSIONES, validar_tamano_imagen])

    def __str__(self):
        return self.nombre


class Desarrolladora(models.Model):

    nombre = models.CharField(max_length=100, unique=True,validators=[validar_no_solo_numeros])
    pais = models.CharField(max_length=60)
    anio_fundacion = models.PositiveIntegerField(validators=[validar_anio_fundacion])
    imagen = models.ImageField(upload_to='desarrolladoras/', blank=True, null=True,validators=[EXTENSIONES, validar_tamano_imagen])

    def __str__(self):
        return self.nombre


class Videojuego(models.Model):

    DISPONIBILIDAD = [
        ('MULTIPLATAFORMA', 'Multiplataforma'),
        ('EXCLUSIVO_CONSOLA', 'Exclusivo de consola'),
        ('EXCLUSIVO_TOTAL', 'Exclusivo total'),
    ]

    titulo = models.CharField(max_length=150, validators=[validar_no_solo_numeros])
    genero = models.CharField(max_length=60)
    fecha_lanzamiento = models.DateField(validators=[validar_fecha_no_futura])
    precio = models.PositiveIntegerField(validators=[validar_precio])
    disponibilidad = models.CharField(max_length=20, choices=DISPONIBILIDAD) # Relación 1 a muchos: una desarrolladora tiene muchos juegos
    desarrolladora = models.ForeignKey(Desarrolladora, on_delete=models.CASCADE,related_name='juegos') # Relación muchos a muchos: un juego está en varias plataformas
    plataformas = models.ManyToManyField(Plataforma, related_name='juegos')
    imagen = models.ImageField(upload_to='videojuegos/', blank=True, null=True, validators=[EXTENSIONES, validar_tamano_imagen])

    def __str__(self):
        return self.titulo
