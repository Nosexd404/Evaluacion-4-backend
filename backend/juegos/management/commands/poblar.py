"""
Comando para poblar la base de datos.
Los datos de abajo fueron generados con IA (Claude) a partir del Anexo 1.

Uso:  python manage.py poblar

Si existe la carpeta "imagenes_poblar" (creada con: python manage.py guardar_imagenes)
se usan esas imágenes. Si no, se dibuja una imagen de color con el nombre.
"""
from datetime import date
from io import BytesIO

from django.conf import settings
from django.contrib.auth.models import User
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.utils.text import slugify
from PIL import Image, ImageDraw, ImageFont

from juegos.models import Plataforma, Desarrolladora, Videojuego

CARPETA_IMAGENES = settings.BASE_DIR / 'imagenes_poblar'


# ------------------ DATOS GENERADOS CON IA ------------------
PLATAFORMAS = [
    # (nombre, tipo, fabricante, color de la imagen)
    ('PlayStation 5', 'DISPOSITIVO', 'Sony', '#003791'),
    ('Xbox Series X', 'DISPOSITIVO', 'Microsoft', '#107C10'),
    ('Nintendo Switch', 'DISPOSITIVO', 'Nintendo', '#E60012'),
    ('PC', 'DISPOSITIVO', 'Varios', '#444444'),
    ('Steam', 'DISTRIBUCION', 'Valve', '#171A21'),
    ('Xbox Game Pass', 'SERVICIO', 'Microsoft', '#0E7A0D'),
]

DESARROLLADORAS = [
    # (nombre, país, año de fundación, color)
    ('Nintendo', 'Japón', 1889, '#E60012'),
    ('Santa Monica Studio', 'Estados Unidos', 1999, '#8B0000'),
    ('Mojang Studios', 'Suecia', 2009, '#5B8731'),
    ('Rockstar Games', 'Estados Unidos', 1998, '#FCAF17'),
    ('343 Industries', 'Estados Unidos', 2007, '#1E3A5F'),
]

VIDEOJUEGOS = [
    # (título, género, fecha, precio CLP, disponibilidad, desarrolladora, [plataformas], color)
    ('The Legend of Zelda: Tears of the Kingdom', 'Aventura', date(2023, 5, 12), 59990,
     'EXCLUSIVO_TOTAL', 'Nintendo', ['Nintendo Switch'], '#2E8B57'),
    ('Super Mario Bros. Wonder', 'Plataformas', date(2023, 10, 20), 49990,
     'EXCLUSIVO_TOTAL', 'Nintendo', ['Nintendo Switch'], '#E52521'),
    ('God of War Ragnarök', 'Acción', date(2022, 11, 9), 54990,
     'EXCLUSIVO_CONSOLA', 'Santa Monica Studio', ['PlayStation 5', 'PC'], '#5A1E1E'),
    ('Halo Infinite', 'Shooter', date(2021, 12, 8), 39990,
     'EXCLUSIVO_CONSOLA', '343 Industries', ['Xbox Series X', 'PC'], '#2F4F4F'),
    ('Minecraft', 'Sandbox', date(2011, 11, 18), 19990,
     'MULTIPLATAFORMA', 'Mojang Studios',
     ['PlayStation 5', 'Xbox Series X', 'Nintendo Switch', 'PC'], '#6AA84F'),
    ('Grand Theft Auto V', 'Acción', date(2013, 9, 17), 29990,
     'MULTIPLATAFORMA', 'Rockstar Games', ['PlayStation 5', 'Xbox Series X', 'Steam'], '#1C1C1C'),
]
# ------------------------------------------------------------


def crear_imagen(texto, color):
    """Crea una imagen PNG simple (fondo de color + texto) para usar de ejemplo."""
    img = Image.new('RGB', (400, 250), color)
    dibujo = ImageDraw.Draw(img)
    fuente = ImageFont.load_default(size=26)
    dibujo.text((20, 105), texto[:24], fill='white', font=fuente)
    buffer = BytesIO()
    img.save(buffer, format='PNG')
    nombre_archivo = texto.lower().replace(' ', '_').replace(':', '').replace('.', '') + '.png'
    return ContentFile(buffer.getvalue(), name=nombre_archivo)


def obtener_imagen(subcarpeta, nombre, color):
    """Usa la imagen guardada en imagenes_poblar/ si existe; si no, crea una de color."""
    for archivo in (CARPETA_IMAGENES / subcarpeta).glob(slugify(nombre) + '.*'):
        return ContentFile(archivo.read_bytes(), name=archivo.name)
    return crear_imagen(nombre, color)


class Command(BaseCommand):
    help = 'Llena la base de datos con datos de ejemplo generados con IA'

    def handle(self, *args, **kwargs):
        # Se borra lo anterior para no duplicar
        Videojuego.objects.all().delete()
        Plataforma.objects.all().delete()
        Desarrolladora.objects.all().delete()

        # Usuario para iniciar sesión desde React
        if not User.objects.filter(username='admin').exists():
            User.objects.create_superuser('admin', 'admin@correo.cl', 'Admin12345')

        for nombre, tipo, fabricante, color in PLATAFORMAS:
            Plataforma.objects.create(nombre=nombre, tipo=tipo, fabricante=fabricante,
                                      imagen=obtener_imagen('plataformas', nombre, color))

        for nombre, pais, anio, color in DESARROLLADORAS:
            Desarrolladora.objects.create(nombre=nombre, pais=pais, anio_fundacion=anio,
                                          imagen=obtener_imagen('desarrolladoras', nombre, color))

        for titulo, genero, fecha, precio, disp, dev, plats, color in VIDEOJUEGOS:
            juego = Videojuego.objects.create(
                titulo=titulo, genero=genero, fecha_lanzamiento=fecha, precio=precio,
                disponibilidad=disp,
                desarrolladora=Desarrolladora.objects.get(nombre=dev),
                imagen=obtener_imagen('videojuegos', titulo, color),
            )
            juego.plataformas.set(Plataforma.objects.filter(nombre__in=plats))

        self.stdout.write(self.style.SUCCESS(
            'Datos cargados. Usuario: admin  /  Contraseña: Admin12345'))
