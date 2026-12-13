import { useEffect, useRef } from 'react'
import { Center, Loader } from '@mantine/core'
import { useKeycloak } from '../context/KeycloakContext'

function PrivateRoute({ children }) {
  const { authenticated, login } = useKeycloak()
  const hasTriggeredLogin = useRef(false)

  useEffect(() => {
    if (!authenticated && !hasTriggeredLogin.current) {
      hasTriggeredLogin.current = true
      login()
    }
  }, [authenticated, login])

  if (!authenticated) {
    return (
      <Center h='60vh'>
        <Loader color='blue' />
      </Center>
    )
  }

  return children
}

export default PrivateRoute
