import { useState, useEffect } from 'react'
import { pedir, textoError } from '../api'

const VACIO = { nombre: '', pais: '', anio_fundacion: '' }

// Mismo patrón que Plataformas
function Desarrolladoras({ conSesion }) {
  const [lista, setLista] = useState([])
  const [form, setForm] = useState(VACIO)
  const [imagen, setImagen] = useState(null)
  const [editandoId, setEditandoId] = useState(null)
  const [mensaje, setMensaje] = useState('')

  async function cargar() {
    setLista(await pedir('/desarrolladoras/'))   // GET
  }

  useEffect(() => { cargar() }, [])

  function cambiar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function guardar(e) {
    e.preventDefault()
    const datos = new FormData()
    datos.append('nombre', form.nombre)
    datos.append('pais', form.pais)
    datos.append('anio_fundacion', form.anio_fundacion)
    if (imagen) datos.append('imagen', imagen)
    try {
      if (editandoId) {
        await pedir('/desarrolladoras/' + editandoId + '/', 'PUT', datos)
        setMensaje('Desarrolladora actualizada')
      } else {
        await pedir('/desarrolladoras/', 'POST', datos)
        setMensaje('Desarrolladora creada')
      }
      limpiar()
      cargar()
    } catch (error) {
      setMensaje('Error: ' + textoError(error))
    }
  }

  function editar(d) {
    setEditandoId(d.id)
    setForm({ nombre: d.nombre, pais: d.pais, anio_fundacion: d.anio_fundacion })
    window.scrollTo(0, 0)
  }

  async function eliminar(d) {
    if (!confirm('¿Eliminar ' + d.nombre + '? También se borrarán sus juegos.')) return
    try {
      await pedir('/desarrolladoras/' + d.id + '/', 'DELETE')
      setMensaje('Desarrolladora eliminada')
      cargar()
    } catch (error) {
      setMensaje('Error: ' + textoError(error))
    }
  }

  function limpiar() {
    setForm(VACIO)
    setImagen(null)
    setEditandoId(null)
    document.getElementById('imagen-desarrolladora').value = ''
  }

  return (
    <section>
      {conSesion && (
        <form className="formulario" onSubmit={guardar}>
          <h2>{editandoId ? 'Editar desarrolladora' : 'Nueva desarrolladora'}</h2>
          <input name="nombre" placeholder="Nombre" value={form.nombre} onChange={cambiar} required />
          <input name="pais" placeholder="País" value={form.pais} onChange={cambiar} required />
          <input name="anio_fundacion" type="number" placeholder="Año de fundación" value={form.anio_fundacion} onChange={cambiar} required />
          <input id="imagen-desarrolladora" type="file" accept="image/*" onChange={e => setImagen(e.target.files[0])} />
          <div>
            <button>{editandoId ? 'Guardar cambios' : 'Crear'}</button>
            {editandoId && <button type="button" onClick={limpiar}>Cancelar</button>}
          </div>
        </form>
      )}

      {mensaje && <p className="mensaje">{mensaje}</p>}

      <div className="tarjetas">
        {lista.map(d => (
          <div className="tarjeta" key={d.id}>
            {d.imagen && <img src={d.imagen} alt={d.nombre} />}
            <h3>{d.nombre}</h3>
            <p>{d.pais}</p>
            <p>Fundada en {d.anio_fundacion}</p>
            {conSesion && (
              <div className="acciones">
                <button onClick={() => editar(d)}>Editar</button>
                <button className="borrar" onClick={() => eliminar(d)}>Eliminar</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

export default Desarrolladoras
