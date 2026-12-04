
import { Routes, Route } from 'react-router'

import MainLayout from '../layouts/MainLayout'

import HomePage from '../pages/HomePage'
import UniversesPage from '../pages/UniversesPage'
import UniversePage from '../pages/UniversePage'
import BuildSetupPage from '../pages/BuildSetupPage'
import RoomPage from '../pages/RoomPage'
import BuildGamePage from '../pages/BuildGamePage'
import BuildResultsPage from '../pages/BuildResultsPage'
import ProfilePage from '../pages/ProfilePage'
import PlaceholderPage from '../pages/PlaceholderPage'
import NotFoundPage from '../pages/NotFoundPage'
import UIKitPage from '../pages/UIKitPage'

import LiveBuildPage from '../features/build/LiveBuildPage'

const pages = [
  {
    path: '/partida/:id',
    title: 'Partida',
    description: 'Demuestra tus conocimientos.',
  },
  {
    path: '/resultados/:id',
    title: 'Resultados',
    description: 'Descubre quién construyó al mejor personaje.',
  },
  {
    path: '/ajustes',
    title: 'Ajustes',
    description: 'Personaliza tu experiencia en MULTINAO.',
  },
  {
    path: '/login',
    title: 'Iniciar sesión',
    description: 'Accede a tu cuenta de MULTINAO.',
  },
  {
    path: '/registro',
    title: 'Crear cuenta',
    description: 'Comienza tu aventura competitiva.',
  },
]

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />

        <Route
          path="/universos"
          element={<UniversesPage />}
        />

        <Route
          path="/universos/:universeId"
          element={<UniversePage />}
        />

        <Route
          path="/jugar/build"
          element={<BuildSetupPage />}
        />

        <Route path="/jugar/build/cpu" element={<LiveBuildPage />} />

        <Route
          path="/sala/:code"
          element={<RoomPage />}
        />

        <Route
          path="/perfil"
          element={<ProfilePage />}
        />

        {import.meta.env.DEV && (
          <>
            <Route
              path="/dev/build"
              element={<BuildGamePage />}
            />

            <Route
              path="/dev/build-live"
              element={<LiveBuildPage />}
            />

            <Route
              path="/dev/results"
              element={<BuildResultsPage />}
            />
          </>
        )}

        {pages.map(({ path, title, description }) => (
          <Route
            key={path}
            path={path}
            element={
              <PlaceholderPage
                title={title}
                description={description}
              />
            }
          />
        ))}

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {import.meta.env.DEV && (
        <Route
          path="/dev/ui"
          element={<UIKitPage />}
        />
      )}
    </Routes>
  )
}
