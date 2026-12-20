import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Hoje from './pages/Hoje'
import LimparCabeca from './pages/LimparCabeca'
import Direcao from './pages/Direcao'
import Evolucao from './pages/Evolucao'
import PaginaLivre from './pages/PaginaLivre'
import Rotina from './pages/Rotina'
import FimDeSemana from './pages/FimDeSemana'
import Planejamento from './pages/Planejamento'

function PrivateRoutes() {
  const { user } = useAuth()
  if (!user) return <Login />
  return <Layout><Routes>
    <Route path="/" element={<Dashboard />} />
    <Route path="/hoje" element={<Hoje />} />
    <Route path="/planejamento" element={<Planejamento />} />
    <Route path="/rotina" element={<Rotina />} />
    <Route path="/fim-de-semana" element={<FimDeSemana />} />
    <Route path="/limpar" element={<LimparCabeca />} />
    <Route path="/direcao" element={<Direcao />} />
    <Route path="/evolucao" element={<Evolucao />} />
    <Route path="/livre" element={<PaginaLivre />} />
    <Route path="*" element={<Navigate to="/" />} />
  </Routes></Layout>
}
export default function App() {
  return <AuthProvider><BrowserRouter><PrivateRoutes /></BrowserRouter></AuthProvider>
}
