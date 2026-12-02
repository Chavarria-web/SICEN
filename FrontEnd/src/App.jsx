import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'
import Layout from './components/Layout.jsx'
import RutaProtegida from './components/RutaProtegida.jsx'
import Colaboradores from './pages/Colaboradores.jsx'
import Catalogos from './pages/Catalogos.jsx'
import Censos from './pages/Censos.jsx'
import FormularioNuevo from './pages/FormularioNuevo.jsx'
import Formularios from './pages/Formularios.jsx'
import LlenarEnvio from './pages/LlenarEnvio.jsx'
import Informes from './pages/Informes.jsx'
import Login from './pages/Login.jsx'
import MisCensos from './pages/MisCensos.jsx'
import Notificaciones from './pages/Notificaciones.jsx'
import Revision from './pages/Revision.jsx'
import RevisionDetalle from './pages/RevisionDetalle.jsx'

const INICIO = { JefaturaDAE: '/censos', TecnicoDAE: '/revision', Director: '/mis-censos' }

function Inicio() {
  const { usuario } = useAuth()
  return <Navigate to={INICIO[usuario.rol] ?? '/login'} replace />
}

function NoEncontrado() {
  return (
    <section>
      <h1 className="h3">Página no encontrada</h1>
      <p>La dirección solicitada no existe.</p>
    </section>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<RutaProtegida />}>
        <Route element={<Layout />}>
          <Route index element={<Inicio />} />
          <Route path="notificaciones" element={<Notificaciones />} />
          <Route element={<RutaProtegida roles={['JefaturaDAE']} />}>
            <Route path="censos" element={<Censos />} />
            <Route path="formularios" element={<Formularios />} />
            <Route path="formularios/nuevo" element={<FormularioNuevo />} />
            <Route path="colaboradores" element={<Colaboradores />} />
            <Route path="catalogos" element={<Catalogos />} />
          </Route>
          <Route element={<RutaProtegida roles={['JefaturaDAE', 'TecnicoDAE']} />}>
            <Route path="revision" element={<Revision />} />
            <Route path="revision/:id" element={<RevisionDetalle />} />
            <Route path="informes" element={<Informes />} />
          </Route>
          <Route element={<RutaProtegida roles={['Director']} />}>
            <Route path="mis-censos" element={<MisCensos />} />
            <Route path="envios/:id" element={<LlenarEnvio />} />
          </Route>
          <Route path="*" element={<NoEncontrado />} />
        </Route>
      </Route>
    </Routes>
  )
}
