import { useEffect } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  AppShell,
  Avatar,
  Badge,
  Burger,
  Button,
  Divider,
  Drawer,
  Group,
  Menu,
  NavLink as MantineNavLink,
  Stack,
  Text
} from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import {
  IconChevronDown,
  IconHome,
  IconLogin,
  IconLogout,
  IconMovie,
  IconSettings,
  IconWand
} from '@tabler/icons-react'
import { useKeycloak } from '../context/KeycloakContext'
import { getAvatarUrl } from '../misc/Helpers'

const headerStyle = {
  borderBottom: '1px solid var(--mantine-color-gray-3)',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)'
}

function Navbar() {
  const { authenticated, username, avatar, isAdmin, login, logout } =
    useKeycloak()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [opened, { toggle, close }] = useDisclosure(false)

  useEffect(() => {
    close()
  }, [pathname, close])

  const isHome = pathname === '/' || pathname === '/home'
  const isAdminActive = pathname === '/movies' || pathname === '/wizard'

  const handleLogout = () => {
    close()
    navigate('/')
    logout()
  }

  const handleLogin = () => {
    close()
    login()
  }

  const activeLabel = (active) => ({
    label: {
      textDecoration: active ? 'underline' : 'none',
      textUnderlineOffset: 4,
      color: active ? 'var(--mantine-color-blue-7)' : undefined
    }
  })

  const userAvatar = (
    <Avatar
      src={avatar ? getAvatarUrl(avatar) : null}
      alt={username}
      size='sm'
      radius='xl'
      color='blue'
    />
  )

  const roleBadge = (
    <Badge
      size='xs'
      color={isAdmin ? 'blue' : 'gray'}
      variant='light'
      radius='sm'
    >
      {isAdmin ? 'Admin' : 'User'}
    </Badge>
  )

  return (
    <>
      <AppShell.Header bg='white' style={headerStyle}>
        <Group justify='space-between' h='100%' px='md'>
          <Group gap='md'>
            <Button
              component={NavLink}
              to='/'
              variant='subtle'
              color='gray'
              size='md'
              leftSection={
                <IconMovie size={22} color='var(--mantine-color-blue-6)' />
              }
            >
              <Text fw={700} size='md' c='gray.8'>
                Movies UI
              </Text>
            </Button>

            <Group gap='xs' visibleFrom='sm'>
              <Button
                component={NavLink}
                to='/home'
                variant='subtle'
                color='gray'
                fw={isHome ? 600 : 500}
                styles={activeLabel(isHome)}
              >
                Home
              </Button>

              {isAdmin && (
                <Menu position='bottom-start' withArrow>
                  <Menu.Target>
                    <Button
                      variant='subtle'
                      color='gray'
                      fw={isAdminActive ? 600 : 500}
                      rightSection={<IconChevronDown size={14} />}
                      styles={activeLabel(isAdminActive)}
                    >
                      Admin
                    </Button>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item
                      component={NavLink}
                      to='/movies'
                      leftSection={<IconMovie size={16} />}
                    >
                      Movies
                    </Menu.Item>
                    <Menu.Item
                      component={NavLink}
                      to='/wizard'
                      leftSection={<IconWand size={16} />}
                    >
                      Movie Wizard
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              )}
            </Group>
          </Group>

          <Group gap='sm' visibleFrom='sm'>
            {authenticated ? (
              <Menu position='bottom-end' withArrow>
                <Menu.Target>
                  <Button
                    variant='subtle'
                    color='gray'
                    leftSection={userAvatar}
                    rightSection={<IconChevronDown size={14} />}
                    aria-label='Open user menu'
                  >
                    <Text size='sm' fw={500} c='gray.8'>
                      {username}
                    </Text>
                  </Button>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Label>
                    <Group gap='xs'>
                      <Text size='sm' fw={600}>
                        {username}
                      </Text>
                      {roleBadge}
                    </Group>
                  </Menu.Label>
                  <Menu.Item
                    component={NavLink}
                    to='/settings'
                    leftSection={<IconSettings size={16} />}
                  >
                    Settings
                  </Menu.Item>
                  <Menu.Divider />
                  <Menu.Item
                    color='red'
                    leftSection={<IconLogout size={16} />}
                    onClick={handleLogout}
                  >
                    Logout
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
            ) : (
              <Button
                color='blue'
                leftSection={<IconLogin size={16} />}
                onClick={handleLogin}
              >
                Login
              </Button>
            )}
          </Group>

          <Burger
            opened={opened}
            onClick={toggle}
            hiddenFrom='sm'
            aria-label='Toggle navigation'
          />
        </Group>
      </AppShell.Header>

      <Drawer
        opened={opened}
        onClose={close}
        title='Menu'
        position='right'
        size='xs'
      >
        <Stack gap='xs'>
          {authenticated && (
            <>
              <Group gap='sm' px='xs'>
                {userAvatar}
                <Stack gap={2}>
                  <Text fw={600}>{username}</Text>
                  {roleBadge}
                </Stack>
              </Group>
              <Divider my='xs' />
            </>
          )}

          <MantineNavLink
            component={NavLink}
            to='/home'
            label='Home'
            leftSection={<IconHome size={18} />}
            active={isHome}
            onClick={close}
          />
          {isAdmin && (
            <>
              <MantineNavLink
                component={NavLink}
                to='/movies'
                label='Movies'
                leftSection={<IconMovie size={18} />}
                active={pathname === '/movies'}
                onClick={close}
              />
              <MantineNavLink
                component={NavLink}
                to='/wizard'
                label='Movie Wizard'
                leftSection={<IconWand size={18} />}
                active={pathname === '/wizard'}
                onClick={close}
              />
            </>
          )}

          {authenticated ? (
            <>
              <MantineNavLink
                component={NavLink}
                to='/settings'
                label='Settings'
                leftSection={<IconSettings size={18} />}
                active={pathname === '/settings'}
                onClick={close}
              />
              <Divider my='xs' />
              <MantineNavLink
                label='Logout'
                leftSection={<IconLogout size={18} />}
                color='red'
                onClick={handleLogout}
              />
            </>
          ) : (
            <MantineNavLink
              label='Login'
              leftSection={<IconLogin size={18} />}
              onClick={handleLogin}
            />
          )}
        </Stack>
      </Drawer>
    </>
  )
}

export default Navbar
