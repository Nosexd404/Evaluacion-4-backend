import { useState } from 'react'
import Login from './components/Login'
import Videojuegos from './components/Videojuegos'
import Plataformas from './components/Plataformas'
import Desarrolladoras from './components/Desarrolladoras'

function App() {
  // Si hay token guardado, el usuario ya inició sesión
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [seccion, setSeccion] = useState('videojuegos')

  function cerrarSesion() {
    localStorage.removeItem('token')
    setToken(null)
  }

  return (
    <div className="contenedor">
      <header>
        <h1>Videojuegos</h1>
        {token
          ? <button onClick={cerrarSesion}>Cerrar sesión</button>
          : <Login alEntrar={setToken} />}
      </header>

      {!token && <p className="aviso">Puedes ver los datos sin sesión. Para crear, editar o borrar debes iniciar sesión.</p>}

      <nav>
        <button className={seccion === 'videojuegos' ? 'activo' : ''} onClick={() => setSeccion('videojuegos')}>Videojuegos</button>
        <button className={seccion === 'plataformas' ? 'activo' : ''} onClick={() => setSeccion('plataformas')}>Plataformas</button>
        <button className={seccion === 'desarrolladoras' ? 'activo' : ''} onClick={() => setSeccion('desarrolladoras')}>Desarrolladoras</button>
      </nav>

      {seccion === 'videojuegos' && <Videojuegos conSesion={!!token} />}
      {seccion === 'plataformas' && <Plataformas conSesion={!!token} />}
      {seccion === 'desarrolladoras' && <Desarrolladoras conSesion={!!token} />}
    </div>
  )
}

export default App
