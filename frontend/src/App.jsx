import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './routes/ProtectedRoute'
import Login from './pages/auth/Login'
import PlaceholderPage from './components/PlaceholderPage'
import PersonnelLayout from './layouts/PersonnelLayout'
import RHLayout from './layouts/RHLayout'
import AdminLayout from './layouts/AdminLayout'
import Dashboard from './pages/personnel/Dashboard'
import NouvelleDemande from './pages/personnel/NouvelleDemande'
import MesDemandes from './pages/personnel/MesDemandes'
import Historique from './pages/personnel/Historique'
import DashboardRH from './pages/rh/DashboardRH'
import DemandesConge from './pages/rh/DemandesConge'
import EtatConges from './pages/rh/EtatConges'
import Calendrier from './pages/rh/Calendrier'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/personnel"
        element={
          <ProtectedRoute roles={['PERSONNEL']}>
            <PersonnelLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/personnel/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="nouvelle-demande" element={<NouvelleDemande />} />
        <Route path="mes-demandes" element={<MesDemandes />} />
        <Route path="historique" element={<Historique />} />
      </Route>

      <Route
        path="/enseignant"
        element={
          <ProtectedRoute roles={['ENSEIGNANT']}>
            <PersonnelLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/enseignant/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="nouvelle-demande" element={<NouvelleDemande />} />
        <Route path="mes-demandes" element={<MesDemandes />} />
      </Route>

      <Route
        path="/rh"
        element={
          <ProtectedRoute roles={['RH']}>
            <RHLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/rh/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardRH />} />
        <Route path="demandes" element={<DemandesConge />} />
        <Route path="etat-conges" element={<EtatConges />} />
        <Route path="calendrier" element={<Calendrier />} />
        <Route path="personnel" element={<PlaceholderPage title="Personnel administratif" />} />
        <Route path="enseignants" element={<PlaceholderPage title="Enseignants" />} />
        <Route path="rapports" element={<PlaceholderPage title="Rapports" />} />
      </Route>

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['ADMIN']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/utilisateurs" replace />} />
        <Route path="utilisateurs" element={<PlaceholderPage title="Gestion des utilisateurs" />} />
        <Route path="parametres" element={<PlaceholderPage title="Paramètres de la plateforme" />} />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
