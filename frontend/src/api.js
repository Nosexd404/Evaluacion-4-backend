// Funciones para hablar con la API de Django.
// Todas las pantallas usan "pedir()" para no repetir código.

export const API_URL = 'http://127.0.0.1:8000/api'

export async function pedir(ruta, metodo = 'GET', datos = null) {
  const opciones = { method: metodo, headers: {} }

  // Si hay sesión iniciada, se manda el token JWT
  const token = localStorage.getItem('token')
  if (token) {
    opciones.headers['Authorization'] = 'Bearer ' + token
  }

  // FormData = formulario con imagen. Si no, se manda como JSON.
  if (datos instanceof FormData) {
    opciones.body = datos
  } else if (datos) {
    opciones.headers['Content-Type'] = 'application/json'
    opciones.body = JSON.stringify(datos)
  }

  const respuesta = await fetch(API_URL + ruta, opciones)

  if (respuesta.status === 401 && token) {
    localStorage.removeItem('token')
    window.location.reload()
    return new Promise(() => {})
  }

  if (respuesta.status === 204) return null   // DELETE no devuelve nada
  const json = await respuesta.json()
  if (!respuesta.ok) throw json                // error: lo maneja quien llamó
  return json
}

// Convierte el error de Django ({campo: ["mensaje"]}) en texto legible
export function textoError(error) {
  if (error.detail) return error.detail
  return Object.entries(error)
    .map(([campo, mensajes]) => campo + ': ' + mensajes)
    .join(' | ')
}
