import { vi } from 'vitest'
import { render } from '@testing-library/react'
import { MantineProvider } from '@mantine/core'
import { MemoryRouter } from 'react-router-dom'

export function makeKeycloakValue(overrides = {}) {
  return {
    keycloak: {},
    initialized: true,
    authenticated: false,
    token: null,
    tokenParsed: null,
    username: '',
    avatar: '',
    isAdmin: false,
    login: vi.fn(),
    logout: vi.fn(),
    updateAvatar: vi.fn(),
    ...overrides
  }
}

export function makeAuthenticatedUser(overrides = {}) {
  return makeKeycloakValue({
    authenticated: true,
    token: 'token',
    tokenParsed: { preferred_username: 'alice' },
    username: 'alice',
    ...overrides
  })
}

export function makeAuthenticatedAdmin(overrides = {}) {
  return makeAuthenticatedUser({
    username: 'admin',
    isAdmin: true,
    ...overrides
  })
}

function renderWithProviders(
  ui,
  { initialRoute = '/', ...renderOptions } = {}
) {
  function Wrapper({ children }) {
    return (
      <MantineProvider>
        <MemoryRouter initialEntries={[initialRoute]}>{children}</MemoryRouter>
      </MantineProvider>
    )
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions })
}

export * from '@testing-library/react'
export { renderWithProviders as render }
