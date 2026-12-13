import { act, renderHook, waitFor } from '@testing-library/react'
import { KeycloakProvider, useKeycloak } from './KeycloakContext'
import { moviesApi } from '../misc/MoviesApi'

const { keycloakMock } = vi.hoisted(() => ({
  keycloakMock: {
    init: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    updateToken: vi.fn()
  }
}))

vi.mock('keycloak-js', () => {
  function KeycloakMock() {
    return keycloakMock
  }
  return { default: KeycloakMock }
})

vi.mock('../misc/MoviesApi')

function wrapper({ children }) {
  return <KeycloakProvider>{children}</KeycloakProvider>
}

beforeEach(() => {
  vi.clearAllMocks()
  keycloakMock.authenticated = false
  keycloakMock.token = undefined
  keycloakMock.tokenParsed = undefined
  keycloakMock.init.mockResolvedValue(false)
  keycloakMock.updateToken.mockResolvedValue(false)
  moviesApi.getUserExtrasMe.mockResolvedValue({
    status: 200,
    data: { username: 'alice', avatar: 'avatar1' }
  })
  moviesApi.saveUserExtrasMe.mockResolvedValue({
    data: { username: 'alice', avatar: 'avatar1' }
  })
})

describe('KeycloakContext', () => {
  it('initializes in the unauthenticated state', async () => {
    const { result } = renderHook(() => useKeycloak(), { wrapper })

    expect(result.current.initialized).toBe(false)

    await waitFor(() => expect(result.current.initialized).toBe(true))
    expect(result.current.authenticated).toBe(false)
    expect(result.current.username).toBe('')
    expect(result.current.isAdmin).toBe(false)
    expect(keycloakMock.init).toHaveBeenCalledWith({
      onLoad: 'check-sso',
      pkceMethod: 'S256'
    })
  })

  it('syncs authenticated state and fetches the avatar on init', async () => {
    keycloakMock.authenticated = true
    keycloakMock.token = 'jwt-token'
    keycloakMock.tokenParsed = {
      preferred_username: 'alice',
      resource_access: {
        'movies-app': { roles: ['MOVIES_ADMIN', 'MOVIES_USER'] }
      }
    }
    keycloakMock.init.mockResolvedValue(true)

    const { result } = renderHook(() => useKeycloak(), { wrapper })

    await waitFor(() => expect(result.current.initialized).toBe(true))

    expect(result.current.authenticated).toBe(true)
    expect(result.current.token).toBe('jwt-token')
    expect(result.current.username).toBe('alice')
    expect(result.current.isAdmin).toBe(true)
    expect(result.current.avatar).toBe('avatar1')
    expect(moviesApi.getUserExtrasMe).toHaveBeenCalledWith('jwt-token')
  })

  it('creates a user extra when the avatar endpoint returns 404', async () => {
    keycloakMock.authenticated = true
    keycloakMock.token = 'jwt-token'
    keycloakMock.tokenParsed = { preferred_username: 'alice' }
    keycloakMock.init.mockResolvedValue(true)
    moviesApi.getUserExtrasMe.mockResolvedValue({ status: 404 })
    moviesApi.saveUserExtrasMe.mockResolvedValue({
      data: { username: 'alice', avatar: 'alice' }
    })

    const { result } = renderHook(() => useKeycloak(), { wrapper })

    await waitFor(() => expect(result.current.avatar).toBe('alice'))

    expect(moviesApi.saveUserExtrasMe).toHaveBeenCalledWith('jwt-token', {
      avatar: 'alice'
    })
  })

  it('does not mark regular users as admin', async () => {
    keycloakMock.authenticated = true
    keycloakMock.token = 'jwt-token'
    keycloakMock.tokenParsed = {
      preferred_username: 'alice',
      resource_access: { 'movies-app': { roles: ['MOVIES_USER'] } }
    }
    keycloakMock.init.mockResolvedValue(true)

    const { result } = renderHook(() => useKeycloak(), { wrapper })

    await waitFor(() => expect(result.current.initialized).toBe(true))
    expect(result.current.isAdmin).toBe(false)
  })

  it('delegates login and logout to Keycloak', async () => {
    const { result } = renderHook(() => useKeycloak(), { wrapper })
    await waitFor(() => expect(result.current.initialized).toBe(true))

    result.current.login()
    result.current.logout()

    expect(keycloakMock.login).toHaveBeenCalledTimes(1)
    expect(keycloakMock.logout).toHaveBeenCalledTimes(1)
  })

  it('saves and updates the avatar', async () => {
    keycloakMock.authenticated = true
    keycloakMock.token = 'jwt-token'
    keycloakMock.tokenParsed = { preferred_username: 'alice' }
    keycloakMock.init.mockResolvedValue(true)

    const { result } = renderHook(() => useKeycloak(), { wrapper })
    await waitFor(() => expect(result.current.initialized).toBe(true))

    await act(async () => {
      await result.current.updateAvatar('new-avatar')
    })

    expect(moviesApi.saveUserExtrasMe).toHaveBeenCalledWith('jwt-token', {
      avatar: 'new-avatar'
    })
    expect(result.current.avatar).toBe('new-avatar')
  })
})
