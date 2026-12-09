import { useState, useEffect } from 'react'
import { pedir, textoError } from '../api'

// Formulario vacío (se usa al crear y para limpiar)
const VACIO = {
  titulo: '', genero: '', fecha_lanzamiento: '', precio: '',
  disponibilidad: 'MULTIPLATAFORMA', desarrolladora: '', plataformas: [],
}

const DISPONIBILIDAD = {
  MULTIPLATAFORMA: 'Multiplataforma',
  EXCLUSIVO_CONSOLA: 'Exclusivo de consola',
  EXCLUSIVO_TOTAL: 'Exclusivo total',
}

function Videojuegos({ conSesion }) {
  const [juegos, setJuegos] = useState([])
  const [plataformas, setPlataformas] = useState([])
  const [desarrolladoras, setDesarrolladoras] = useState([])
  const [form, setForm] = useState(VACIO)
  const [imagen, setImagen] = useState(null)
  const [editandoId, setEditandoId] = useState(null)  // null = creando
  const [buscar, setBuscar] = useState('')
  const [mensaje, setMensaje] = useState('')

  // GET: cargar juegos (con búsqueda opcional)
  async function cargar() {
    setJuegos(await pedir('/videojuegos/?buscar=' + buscar))
  }

  // Al abrir la pantalla se cargan los juegos y las listas para los <select>
  useEffect(() => {
    cargar()
    pedir('/plataformas/').then(setPlataformas)
    pedir('/desarrolladoras/').then(setDesarrolladoras)
  }, [])

  // Actualiza un campo del formulario
  function cambiar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // Marca o desmarca una plataforma (checkbox)
  function cambiarPlataforma(id) {
    const lista = form.plataformas.includes(id)
      ? form.plataformas.filter(p => p !== id)
      : [...form.plataformas, id]
    setForm({ ...form, plataformas: lista })
  }

  // POST (crear) o PUT (editar)
  async function guardar(e) {
    e.preventDefault()
    // FormData porque se envía una imagen
    const datos = new FormData()
    datos.append('titulo', form.titulo)
    datos.append('genero', form.genero)
    datos.append('fecha_lanzamiento', form.fecha_lanzamiento)
    datos.append('precio', form.precio)
    datos.append('disponibilidad', form.disponibilidad)
    datos.append('desarrolladora', form.desarrolladora)
    form.plataformas.forEach(id => datos.append('plataformas', id))
    if (imagen) datos.append('imagen', imagen)

    try {
      if (editandoId) {
        await pedir('/videojuegos/' + editandoId + '/', 'PUT', datos)
        setMensaje('Juego actualizado (PUT)')
      } else {
        await pedir('/videojuegos/', 'POST', datos)
        setMensaje('Juego creado (POST)')
      }
      limpiar()
      cargar()
    } catch (error) {
      setMensaje('Error: ' + textoError(error))
    }
  }

  // Pasa los datos de un juego al formulario para editarlo
  function editar(juego) {
    setEditandoId(juego.id)
    setForm({
      titulo: juego.titulo, genero: juego.genero,
      fecha_lanzamiento: juego.fecha_lanzamiento, precio: juego.precio,
      disponibilidad: juego.disponibilidad, desarrolladora: juego.desarrolladora,
      plataformas: juego.plataformas,
    })
    window.scrollTo(0, 0)
  }

  // PATCH: cambia SOLO el precio
  async function cambiarPrecio(juego) {
    const nuevo = prompt('Nuevo precio para ' + juego.titulo, juego.precio)
    if (nuevo === null) return
    try {
      await pedir('/videojuegos/' + juego.id + '/', 'PATCH', { precio: nuevo })
      setMensaje('Precio actualizado (PATCH)')
      cargar()
    } catch (error) {
      setMensaje('Error: ' + textoError(error))
    }
  }

  // DELETE
  async function eliminar(juego) {
    if (!confirm('¿Eliminar ' + juego.titulo + '?')) return
    try {
      await pedir('/videojuegos/' + juego.id + '/', 'DELETE')
      setMensaje('Juego eliminado (DELETE)')
      cargar()
    } catch (error) {
      setMensaje('Error: ' + textoError(error))
    }
  }

  function limpiar() {
    setForm(VACIO)
    setImagen(null)
    setEditandoId(null)
    limpiarArchivo()
  }

  // Borra el archivo elegido en el <input type="file">
  function limpiarArchivo() {
    const input = document.getElementById('imagen-juego')
    if (input) input.value = ''
  }

  return (
    <section>
      {conSesion && (
        <form className="formulario" onSubmit={guardar}>
          <h2>{editandoId ? 'Editar juego' : 'Nuevo juego'}</h2>
          <input name="titulo" placeholder="Título" value={form.titulo} onChange={cambiar} required />
          <input name="genero" placeholder="Género" value={form.genero} onChange={cambiar} required />
          <input name="fecha_lanzamiento" type="date" value={form.fecha_lanzamiento} onChange={cambiar} required />
          <input name="precio" type="number" placeholder="Precio (CLP)" value={form.precio} onChange={cambiar} required />

          <select name="disponibilidad" value={form.disponibilidad} onChange={cambiar}>
            {Object.entries(DISPONIBILIDAD).map(([valor, texto]) =>
              <option key={valor} value={valor}>{texto}</option>)}
          </select>

          <select name="desarrolladora" value={form.desarrolladora} onChange={cambiar} required>
            <option value="">-- Desarrolladora --</option>
            {desarrolladoras.map(d => <option key={d.id} value={d.id}>{d.nombre}</option>)}
          </select>

          <div className="checks">
            {plataformas.map(p => (
              <label key={p.id}>
                <input type="checkbox" checked={form.plataformas.includes(p.id)}
                       onChange={() => cambiarPlataforma(p.id)} />
                {p.nombre}
              </label>
            ))}
          </div>

          <input id="imagen-juego" type="file" accept="image/*" onChange={e => setImagen(e.target.files[0])} />

          <div>
            <button>{editandoId ? 'Guardar cambios' : 'Crear'}</button>
            {editandoId && <button type="button" onClick={limpiar}>Cancelar</button>}
          </div>
        </form>
      )}

      {mensaje && <p className="mensaje">{mensaje}</p>}

      <div className="buscador">
        <input placeholder="Buscar por título..." value={buscar} onChange={e => setBuscar(e.target.value)} />
        <button onClick={cargar}>Buscar</button>
      </div>

      <div className="tarjetas">
        {juegos.map(juego => (
          <div className="tarjeta" key={juego.id}>
            {juego.imagen && <img src={juego.imagen} alt={juego.titulo} />}
            <h3>{juego.titulo}</h3>
            <p>{juego.genero} · {juego.fecha_lanzamiento}</p>
            <p><b>${juego.precio.toLocaleString('es-CL')}</b> · {DISPONIBILIDAD[juego.disponibilidad]}</p>
            <p>{juego.desarrolladora_nombre}</p>
            <p>{juego.plataformas_nombres.join(', ')}</p>
            {conSesion && (
              <div className="acciones">
                <button onClick={() => editar(juego)}>Editar</button>
                <button onClick={() => cambiarPrecio(juego)}>Precio</button>
                <button className="borrar" onClick={() => eliminar(juego)}>Eliminar</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

export default Videojuegos
