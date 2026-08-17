import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './routes/ProtectedRoute'
import Loading from './components/Loading'

// Layouts — loaded eagerly (small, always needed)
import PersonnelLayout from './layouts/PersonnelLayout'
import RHLayout from './layouts/RHLayout'
import AdminLayout from './layouts/AdminLayout'

// Auth — eager (first page)
import Login from './pages/auth/Login'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'

// All other pages — lazy loaded for code splitting
const Dashboard       = lazy(() => import('./pages/personnel/Dashboard'))
const NouvelleDemande = lazy(() => import('./pages/personnel/NouvelleDemande'))
const MesDemandes     = lazy(() => import('./pages/personnel/MesDemandes'))
const Historique      = lazy(() => import('./pages/personnel/Historique'))
const MonProfil       = lazy(() => import('./pages/profil/MonProfil'))

const DashboardRH     = lazy(() => import('./pages/rh/DashboardRH'))
const DemandesConge   = lazy(() => import('./pages/rh/DemandesConge'))
const EtatConges      = lazy(() => import('./pages/rh/EtatConges'))
const Calendrier      = lazy(() => import('./pages/rh/Calendrier'))
const PersonnelPage   = lazy(() => import('./pages/rh/Personnel'))
const Rapports        = lazy(() => import('./pages/rh/Rapports'))

const Utilisateurs    = lazy(() => import('./pages/admin/Utilisateurs'))
const AuditLog        = lazy(() => import('./pages/admin/AuditLog'))
const Parametres      = lazy(() => import('./pages/admin/Parametres'))

const PageLoader = () => <Loading label="Chargement…" />

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* ── Personnel ── */}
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
          <Route path="profil" element={<MonProfil />} />
        </Route>

        {/* ── Enseignant ── */}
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
          <Route path="profil" element={<MonProfil />} />
        </Route>

        {/* ── RH ── */}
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
          <Route path="personnel" element={<PersonnelPage categorie="personnel" />} />
          <Route path="enseignants" element={<PersonnelPage categorie="enseignant" />} />
          <Route path="rapports" element={<Rapports />} />
          <Route path="profil" element={<MonProfil />} />
        </Route>

        {/* ── Admin ── */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/utilisateurs" replace />} />
          <Route path="utilisateurs" element={<Utilisateurs />} />
          <Route path="audit" element={<AuditLog />} />
          <Route path="parametres" element={<Parametres />} />
          <Route path="profil" element={<MonProfil />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  )
}
