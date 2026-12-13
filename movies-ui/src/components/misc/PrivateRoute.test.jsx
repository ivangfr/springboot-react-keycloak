import { waitFor } from '@testing-library/react'
import { render, screen, makeKeycloakValue } from '../../test-utils'
import PrivateRoute from './PrivateRoute'
import { useKeycloak } from '../context/KeycloakContext'

vi.mock('../context/KeycloakContext', () => ({
  useKeycloak: vi.fn()
}))

beforeEach(() => {
  vi.clearAllMocks()
})

describe('PrivateRoute', () => {
  it('renders children when authenticated', () => {
    useKeycloak.mockReturnValue(
      makeKeycloakValue({ authenticated: true, username: 'alice' })
    )

    render(
      <PrivateRoute>
        <div>Protected content</div>
      </PrivateRoute>
    )

    expect(screen.getByText('Protected content')).toBeInTheDocument()
  })

  it('triggers login and shows a loader when not authenticated', async () => {
    const login = vi.fn()
    useKeycloak.mockReturnValue(
      makeKeycloakValue({ authenticated: false, login })
    )

    render(
      <PrivateRoute>
        <div>Protected content</div>
      </PrivateRoute>
    )

    expect(screen.queryByText('Protected content')).not.toBeInTheDocument()
    await waitFor(() => expect(login).toHaveBeenCalledTimes(1))
  })
})
