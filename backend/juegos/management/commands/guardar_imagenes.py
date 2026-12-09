"""
Guarda las imágenes que tienen AHORA los registros en la carpeta
"imagenes_poblar", para que el comando "poblar" las use después.

Uso:  python manage.py guardar_imagenes
"""
import shutil
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from django.utils.text import slugify

from juegos.models import Plataforma, Desarrolladora, Videojuego

CARPETA = settings.BASE_DIR / 'imagenes_poblar'


class Command(BaseCommand):
    help = 'Copia las imágenes actuales a la carpeta imagenes_poblar'

    def handle(self, *args, **kwargs):
        # (modelo, subcarpeta, campo que tiene el nombre)
        modelos = [
            (Plataforma, 'plataformas', 'nombre'),
            (Desarrolladora, 'desarrolladoras', 'nombre'),
            (Videojuego, 'videojuegos', 'titulo'),
        ]
        total = 0
        for modelo, subcarpeta, campo in modelos:
            destino = CARPETA / subcarpeta
            destino.mkdir(parents=True, exist_ok=True)

            for registro in modelo.objects.all():
                if not registro.imagen:
                    continue
                # Ej: "God of War Ragnarök" -> "god-of-war-ragnarok.png"
                nombre = slugify(getattr(registro, campo))
                extension = Path(registro.imagen.name).suffix

                # Si había una versión anterior (otra extensión), se borra
                for anterior in destino.glob(nombre + '.*'):
                    anterior.unlink()

                shutil.copy(registro.imagen.path, destino / (nombre + extension))
                total += 1

        self.stdout.write(self.style.SUCCESS(
            f'{total} imágenes guardadas en la carpeta imagenes_poblar'))
