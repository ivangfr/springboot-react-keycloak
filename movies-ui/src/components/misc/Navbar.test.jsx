import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppShell } from '@mantine/core'
import {
  render,
  makeKeycloakValue,
  makeAuthenticatedAdmin,
  makeAuthenticatedUser
} from '../../test-utils'
import Navbar from './Navbar'
import { useKeycloak } from '../context/KeycloakContext'

vi.mock('../context/KeycloakContext', () => ({
  useKeycloak: vi.fn()
}))

function renderNavbar() {
  return render(
    <AppShell header={{ height: 64 }}>
      <Navbar />
    </AppShell>
  )
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('Navbar — unauthenticated', () => {
  beforeEach(() => {
    useKeycloak.mockReturnValue(makeKeycloakValue())
  })

  it('shows the Login button', () => {
    renderNavbar()
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument()
  })

  it('does not show the user menu or admin menu', () => {
    renderNavbar()
    expect(
      screen.queryByRole('button', { name: /open user menu/i })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /admin/i })
    ).not.toBeInTheDocument()
  })

  it('calls login when Login is clicked', async () => {
    const login = vi.fn()
    useKeycloak.mockReturnValue(makeKeycloakValue({ login }))
    renderNavbar()

    await userEvent.click(screen.getByRole('button', { name: /login/i }))

    expect(login).toHaveBeenCalledTimes(1)
  })
})

describe('Navbar — authenticated admin', () => {
  beforeEach(() => {
    useKeycloak.mockReturnValue(makeAuthenticatedAdmin())
  })

  it('shows the username and admin menu', () => {
    renderNavbar()
    expect(screen.getByText('admin')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /admin/i })).toBeInTheDocument()
  })

  it('opens the admin menu with Movies and Movie Wizard', async () => {
    renderNavbar()

    await userEvent.click(screen.getByRole('button', { name: /admin/i }))

    expect(await screen.findByText('Movies')).toBeInTheDocument()
    expect(screen.getByText('Movie Wizard')).toBeInTheDocument()
  })

  it('opens the user menu with Settings and Logout', async () => {
    renderNavbar()

    await userEvent.click(
      screen.getByRole('button', { name: /open user menu/i })
    )

    expect(await screen.findByText('Settings')).toBeInTheDocument()
    expect(screen.getByText('Logout')).toBeInTheDocument()
  })

  it('calls logout when Logout is clicked', async () => {
    const logout = vi.fn()
    useKeycloak.mockReturnValue(makeAuthenticatedAdmin({ logout }))
    renderNavbar()

    await userEvent.click(
      screen.getByRole('button', { name: /open user menu/i })
    )
    await userEvent.click(await screen.findByText('Logout'))

    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))
  })
})

describe('Navbar — authenticated regular user', () => {
  beforeEach(() => {
    useKeycloak.mockReturnValue(makeAuthenticatedUser())
  })

  it('does not show the admin menu', () => {
    renderNavbar()
    expect(
      screen.queryByRole('button', { name: /admin/i })
    ).not.toBeInTheDocument()
  })

  it('shows the username and user menu', () => {
    renderNavbar()
    expect(screen.getByText('alice')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /open user menu/i })
    ).toBeInTheDocument()
  })
})
