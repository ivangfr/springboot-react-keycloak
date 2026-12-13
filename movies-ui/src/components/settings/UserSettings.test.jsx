import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { render, makeAuthenticatedUser } from '../../test-utils'
import UserSettings from './UserSettings'
import { moviesApi } from '../misc/MoviesApi'
import { useKeycloak } from '../context/KeycloakContext'

vi.mock('../context/KeycloakContext', () => ({
  useKeycloak: vi.fn()
}))

vi.mock('../misc/MoviesApi')

function renderSettings() {
  return render(
    <Routes>
      <Route path='/settings' element={<UserSettings />} />
      <Route path='/' element={<div>Home page</div>} />
    </Routes>,
    { initialRoute: '/settings' }
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  useKeycloak.mockReturnValue(makeAuthenticatedUser({ avatar: 'avatar1' }))
  moviesApi.getUserExtrasMe.mockResolvedValue({
    status: 200,
    data: { username: 'alice', avatar: 'avatar1' }
  })
})

describe('UserSettings', () => {
  it('fetches and displays the current avatar', async () => {
    renderSettings()

    expect(await screen.findByAltText('user-avatar')).toHaveAttribute(
      'src',
      'https://api.dicebear.com/6.x/avataaars/svg?seed=avatar1'
    )
    expect(moviesApi.getUserExtrasMe).toHaveBeenCalledWith('token')
  })

  it('shows a placeholder when there is no avatar', async () => {
    moviesApi.getUserExtrasMe.mockResolvedValue({
      status: 200,
      data: { username: 'alice', avatar: '' }
    })

    renderSettings()

    expect(await screen.findByText('No avatar')).toBeInTheDocument()
  })

  it('disables Save until the avatar changes', async () => {
    renderSettings()
    await screen.findByAltText('user-avatar')

    expect(screen.getByRole('button', { name: /save/i })).toBeDisabled()
  })

  it('shuffles to a new avatar', async () => {
    renderSettings()
    const image = await screen.findByAltText('user-avatar')
    const initialSrc = image.getAttribute('src')

    await userEvent.click(screen.getByRole('button', { name: /shuffle/i }))

    await waitFor(() => {
      expect(screen.getByAltText('user-avatar')).not.toHaveAttribute(
        'src',
        initialSrc
      )
    })
  })

  it('navigates home on Cancel', async () => {
    renderSettings()
    await screen.findByAltText('user-avatar')

    await userEvent.click(screen.getByRole('button', { name: /cancel/i }))

    expect(await screen.findByText('Home page')).toBeInTheDocument()
  })

  it('saves the new avatar and navigates home', async () => {
    const updateAvatar = vi.fn().mockResolvedValue(undefined)
    useKeycloak.mockReturnValue(
      makeAuthenticatedUser({ avatar: 'avatar1', updateAvatar })
    )
    renderSettings()
    await screen.findByAltText('user-avatar')

    await userEvent.click(screen.getByRole('button', { name: /shuffle/i }))
    await userEvent.click(screen.getByRole('button', { name: /save/i }))

    await waitFor(() => expect(updateAvatar).toHaveBeenCalledTimes(1))
    expect(updateAvatar.mock.calls[0][0]).toMatch(/^alice/)
    expect(await screen.findByText('Home page')).toBeInTheDocument()
  })

  it('handles API errors silently', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    moviesApi.getUserExtrasMe.mockRejectedValue({ message: 'Network Error' })

    renderSettings()

    await waitFor(() => expect(moviesApi.getUserExtrasMe).toHaveBeenCalled())
    expect(screen.getByText('No avatar')).toBeInTheDocument()
    console.log.mockRestore()
  })
})
