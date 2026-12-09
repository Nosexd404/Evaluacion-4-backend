import { useState } from 'react'
import { pedir } from '../api'

// Formulario de login: pide el token JWT a /api/token/
function Login({ alEntrar }) {
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')

  async function entrar(e) {
    e.preventDefault()
    try {
      const datos = await pedir('/token/', 'POST', { username: usuario, password: clave })
      localStorage.setItem('token', datos.access)   // se guarda el token
      alEntrar(datos.access)
    } catch {
      setError('Usuario o contraseña incorrectos')
    }
  }

  return (
    <form className="login" onSubmit={entrar}>
      <input placeholder="Usuario" value={usuario} onChange={e => setUsuario(e.target.value)} />
      <input placeholder="Contraseña" type="password" value={clave} onChange={e => setClave(e.target.value)} />
      <button>Entrar</button>
      {error && <span className="error">{error}</span>}
    </form>
  )
}

export default Login
