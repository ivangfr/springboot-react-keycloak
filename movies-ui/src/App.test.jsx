import { render, screen, waitFor } from '@testing-library/react'
import { MantineProvider } from '@mantine/core'
import App from './App'
import { useKeycloak } from './components/context/KeycloakContext'
import { moviesApi } from './components/misc/MoviesApi'
import { makeKeycloakValue, makeAuthenticatedAdmin } from './test-utils'

vi.mock('./components/context/KeycloakContext', () => ({
  KeycloakProvider: ({ children }) => children,
  useKeycloak: vi.fn()
}))

vi.mock('./components/misc/MoviesApi')

function renderAt(path) {
  window.history.pushState({}, '', path)
  return render(
    <MantineProvider>
      <App />
    </MantineProvider>
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  useKeycloak.mockReturnValue(makeKeycloakValue())
  moviesApi.getMovies.mockResolvedValue({ data: [] })
  moviesApi.getUserExtrasMe.mockResolvedValue({
    status: 200,
    data: { username: 'alice', avatar: 'avatar1' }
  })
})

afterEach(() => {
  window.history.pushState({}, '', '/')
})

describe('App routing', () => {
  it('shows the loading screen until Keycloak is initialized', () => {
    useKeycloak.mockReturnValue(makeKeycloakValue({ initialized: false }))

    renderAt('/')

    expect(screen.getByText('Keycloak is loading')).toBeInTheDocument()
  })

  it('renders Home at /', async () => {
    renderAt('/')

    expect(await screen.findByText('No movies')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument()
  })

  it('redirects unknown routes to Home', async () => {
    renderAt('/does-not-exist')

    expect(await screen.findByText('No movies')).toBeInTheDocument()
  })

  it('triggers login for private routes when unauthenticated', async () => {
    const login = vi.fn()
    useKeycloak.mockReturnValue(makeKeycloakValue({ login }))

    renderAt('/movies')

    await waitFor(() => expect(login).toHaveBeenCalled())
    expect(screen.queryByLabelText('ImdbID *')).not.toBeInTheDocument()
  })

  it('renders MoviesPage for admins at /movies', async () => {
    useKeycloak.mockReturnValue(makeAuthenticatedAdmin())

    renderAt('/movies')

    expect(await screen.findByLabelText('ImdbID *')).toBeInTheDocument()
    expect(screen.getByLabelText('Title *')).toBeInTheDocument()
  })

  it('renders UserSettings for authenticated users at /settings', async () => {
    useKeycloak.mockReturnValue(
      makeAuthenticatedAdmin({ username: 'alice', isAdmin: false })
    )

    renderAt('/settings')

    expect(await screen.findByText('Avatar')).toBeInTheDocument()
  })
})
