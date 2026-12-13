import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'
import { AppShell, Center, Loader, Stack, Text } from '@mantine/core'
import {
  KeycloakProvider,
  useKeycloak
} from './components/context/KeycloakContext'
import Home from './components/home/Home'
import Navbar from './components/misc/Navbar'
import PrivateRoute from './components/misc/PrivateRoute'
import MoviesPage from './components/movies/MoviesPage'
import UserSettings from './components/settings/UserSettings'
import MovieWizard from './components/wizard/MovieWizard'
import MovieDetail from './components/movie/MovieDetail'

function Loading() {
  return (
    <Center h='60vh'>
      <Stack align='center' gap='xs'>
        <Loader color='blue' />
        <Text c='dimmed'>Keycloak is loading</Text>
        <Text size='xs' c='dimmed'>
          or running authorization code flow with PKCE
        </Text>
      </Stack>
    </Center>
  )
}

function AppContent() {
  const { initialized } = useKeycloak()

  if (!initialized) {
    return <Loading />
  }

  return (
    <AppShell header={{ height: 64 }}>
      <Navbar />
      <AppShell.Main>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/home' element={<Home />} />
          <Route path='/movies/:id' element={<MovieDetail />} />
          <Route
            path='/movies'
            element={
              <PrivateRoute>
                <MoviesPage />
              </PrivateRoute>
            }
          />
          <Route
            path='/wizard'
            element={
              <PrivateRoute>
                <MovieWizard />
              </PrivateRoute>
            }
          />
          <Route
            path='/settings'
            element={
              <PrivateRoute>
                <UserSettings />
              </PrivateRoute>
            }
          />
          <Route path='*' element={<Navigate to='/' />} />
        </Routes>
      </AppShell.Main>
    </AppShell>
  )
}

function App() {
  return (
    <KeycloakProvider>
      <Router>
        <AppContent />
      </Router>
    </KeycloakProvider>
  )
}

export default App
