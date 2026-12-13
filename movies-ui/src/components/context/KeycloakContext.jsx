import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from 'react'
import Keycloak from 'keycloak-js'
import { config } from '../../Constants'
import { moviesApi } from '../misc/MoviesApi'

const keycloak = new Keycloak({
  url: config.url.KEYCLOAK_BASE_URL,
  realm: 'company-services',
  clientId: 'movies-app'
})

const KeycloakContext = createContext(null)

async function fetchAvatar(token, username) {
  let response = await moviesApi.getUserExtrasMe(token)
  if (response.status === 404) {
    const userExtra = { avatar: username }
    response = await moviesApi.saveUserExtrasMe(token, userExtra)
  }
  return response.data?.avatar ?? username
}

function KeycloakProvider({ children }) {
  const [initialized, setInitialized] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const [token, setToken] = useState(null)
  const [tokenParsed, setTokenParsed] = useState(null)
  const [avatar, setAvatar] = useState('')

  const initRef = useRef(false)

  const syncAuthState = useCallback(() => {
    setAuthenticated(Boolean(keycloak.authenticated))
    setToken(keycloak.token ?? null)
    setTokenParsed(keycloak.tokenParsed ?? null)
  }, [])

  const refreshAvatar = useCallback(async () => {
    if (!keycloak.authenticated) {
      setAvatar('')
      return
    }
    try {
      const username = keycloak.tokenParsed?.preferred_username
      const nextAvatar = await fetchAvatar(keycloak.token, username)
      setAvatar(nextAvatar)
    } catch (error) {
      console.error(error)
    }
  }, [])

  useEffect(() => {
    if (initRef.current) {
      return
    }
    initRef.current = true

    keycloak.onAuthSuccess = async () => {
      syncAuthState()
      await refreshAvatar()
    }
    keycloak.onAuthRefreshSuccess = () => {
      syncAuthState()
    }
    keycloak.onAuthLogout = () => {
      syncAuthState()
      setAvatar('')
    }
    keycloak.onTokenExpired = () => {
      keycloak.updateToken(30).catch(() => keycloak.logout())
    }

    keycloak
      .init({ onLoad: 'check-sso', pkceMethod: 'S256' })
      .then(async (isAuthenticated) => {
        syncAuthState()
        if (isAuthenticated) {
          await refreshAvatar()
        }
        setInitialized(true)
      })
      .catch((error) => {
        console.error(error)
        setInitialized(true)
      })

    const interval = setInterval(() => {
      if (keycloak.authenticated) {
        keycloak
          .updateToken(30)
          .then((refreshed) => {
            if (refreshed) {
              syncAuthState()
            }
          })
          .catch(() => keycloak.logout())
      }
    }, 30000)

    return () => clearInterval(interval)
  }, [refreshAvatar, syncAuthState])

  const login = useCallback(() => keycloak.login(), [])

  const logout = useCallback(() => keycloak.logout(), [])

  const updateAvatar = useCallback(async (nextAvatar) => {
    if (!keycloak.token) {
      return
    }
    await moviesApi.saveUserExtrasMe(keycloak.token, { avatar: nextAvatar })
    setAvatar(nextAvatar)
  }, [])

  const username = tokenParsed?.preferred_username ?? ''
  const isAdmin =
    tokenParsed?.resource_access?.['movies-app']?.roles?.includes(
      'MOVIES_ADMIN'
    ) ?? false

  const contextValue = {
    keycloak,
    initialized,
    authenticated,
    token,
    tokenParsed,
    username,
    avatar,
    isAdmin,
    login,
    logout,
    updateAvatar
  }

  return (
    <KeycloakContext.Provider value={contextValue}>
      {children}
    </KeycloakContext.Provider>
  )
}

function useKeycloak() {
  const context = useContext(KeycloakContext)
  if (!context) {
    throw new Error('useKeycloak must be used within a KeycloakProvider')
  }
  return context
}

export { KeycloakProvider, useKeycloak }
