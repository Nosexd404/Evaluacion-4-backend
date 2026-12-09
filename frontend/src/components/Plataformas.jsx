import { useState, useEffect } from 'react'
import { pedir, textoError } from '../api'

const VACIO = { nombre: '', tipo: 'DISPOSITIVO', fabricante: '' }

const TIPOS = {
  DISPOSITIVO: 'Dispositivo (hardware)',
  DISTRIBUCION: 'Distribución digital (tienda)',
  SERVICIO: 'Servicio y nube',
}

// Mismo patrón que Videojuegos, pero más corto
function Plataformas({ conSesion }) {
  const [lista, setLista] = useState([])
  const [form, setForm] = useState(VACIO)
  const [imagen, setImagen] = useState(null)
  const [editandoId, setEditandoId] = useState(null)
  const [mensaje, setMensaje] = useState('')

  async function cargar() {
    setLista(await pedir('/plataformas/'))   // GET
  }

  useEffect(() => { cargar() }, [])

  function cambiar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function guardar(e) {
    e.preventDefault()
    const datos = new FormData()
    datos.append('nombre', form.nombre)
    datos.append('tipo', form.tipo)
    datos.append('fabricante', form.fabricante)
    if (imagen) datos.append('imagen', imagen)
    try {
      if (editandoId) {
        await pedir('/plataformas/' + editandoId + '/', 'PUT', datos)
        setMensaje('Plataforma actualizada')
      } else {
        await pedir('/plataformas/', 'POST', datos)
        setMensaje('Plataforma creada')
      }
      limpiar()
      cargar()
    } catch (error) {
      setMensaje('Error: ' + textoError(error))
    }
  }

  function editar(p) {
    setEditandoId(p.id)
    setForm({ nombre: p.nombre, tipo: p.tipo, fabricante: p.fabricante })
    window.scrollTo(0, 0)
  }

  async function eliminar(p) {
    if (!confirm('¿Eliminar ' + p.nombre + '?')) return
    try {
      await pedir('/plataformas/' + p.id + '/', 'DELETE')
      setMensaje('Plataforma eliminada')
      cargar()
    } catch (error) {
      setMensaje('Error: ' + textoError(error))
    }
  }

  function limpiar() {
    setForm(VACIO)
    setImagen(null)
    setEditandoId(null)
    document.getElementById('imagen-plataforma').value = ''
  }

  return (
    <section>
      {conSesion && (
        <form className="formulario" onSubmit={guardar}>
          <h2>{editandoId ? 'Editar plataforma' : 'Nueva plataforma'}</h2>
          <input name="nombre" placeholder="Nombre" value={form.nombre} onChange={cambiar} required />
          <select name="tipo" value={form.tipo} onChange={cambiar}>
            {Object.entries(TIPOS).map(([valor, texto]) =>
              <option key={valor} value={valor}>{texto}</option>)}
          </select>
          <input name="fabricante" placeholder="Fabricante" value={form.fabricante} onChange={cambiar} required />
          <input id="imagen-plataforma" type="file" accept="image/*" onChange={e => setImagen(e.target.files[0])} />
          <div>
            <button>{editandoId ? 'Guardar cambios' : 'Crear'}</button>
            {editandoId && <button type="button" onClick={limpiar}>Cancelar</button>}
          </div>
        </form>
      )}

      {mensaje && <p className="mensaje">{mensaje}</p>}

      <div className="tarjetas">
        {lista.map(p => (
          <div className="tarjeta" key={p.id}>
            {p.imagen && <img src={p.imagen} alt={p.nombre} />}
            <h3>{p.nombre}</h3>
            <p>{TIPOS[p.tipo]}</p>
            <p>🏭 {p.fabricante}</p>
            {conSesion && (
              <div className="acciones">
                <button onClick={() => editar(p)}>Editar</button>
                <button className="borrar" onClick={() => eliminar(p)}>Eliminar</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

export default Plataformas
