import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Hoje from './pages/Hoje'
import Evolucao from './pages/Evolucao'
import PaginaLivre from './pages/PaginaLivre'
import Rotina from './pages/Rotina'
import FimDeSemana from './pages/FimDeSemana'
import Execucao from './pages/Execucao'
import FontesDeRenda from './pages/FontesDeRenda'

function PrivateRoutes() {
  const { user } = useAuth()
  if (!user) return <Login />
  return <Layout><Routes>
    <Route path="/" element={<Dashboard />} />
    <Route path="/hoje" element={<Hoje />} />
    <Route path="/planejamento" element={<Execucao />} />
    <Route path="/fontes-de-renda" element={<FontesDeRenda />} />
    <Route path="/rotina" element={<Rotina />} />
    <Route path="/fim-de-semana" element={<FimDeSemana />} />
    <Route path="/evolucao" element={<Evolucao />} />
    <Route path="/livre" element={<PaginaLivre />} />
    <Route path="*" element={<Navigate to="/" />} />
  </Routes></Layout>
}
export default function App() {
  return <AuthProvider><BrowserRouter><PrivateRoutes /></BrowserRouter></AuthProvider>
}
