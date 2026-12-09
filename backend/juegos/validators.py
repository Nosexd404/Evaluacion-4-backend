from datetime import date
from django.core.exceptions import ValidationError


def validar_no_solo_numeros(valor):
    #Un nombre o título no puede ser solo números (ej: '12345')
    if valor.strip().isdigit():
        raise ValidationError('El texto no puede contener solo números.')


def validar_precio(valor):
    if valor < 0:
        raise ValidationError('El precio no puede ser negativo.')
    if valor > 200000:
        raise ValidationError('El precio no puede superar los $200.000.')


def validar_fecha_no_futura(valor):
    if valor > date.today():
        raise ValidationError('La fecha no puede estar en el futuro.')


def validar_anio_fundacion(valor):
    if valor < 1850 or valor > date.today().year:
        raise ValidationError(f'El año debe estar entre 1850 y {date.today().year}.')


def validar_tamano_imagen(imagen):
    limite_mb = 2
    if imagen.size > limite_mb * 1024 * 1024:
        raise ValidationError(f'La imagen no puede pesar más de {limite_mb} MB.')
