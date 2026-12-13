import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import {
  render,
  makeKeycloakValue,
  makeAuthenticatedUser
} from '../../test-utils'
import MovieDetail from './MovieDetail'
import { moviesApi } from '../misc/MoviesApi'
import { useKeycloak } from '../context/KeycloakContext'

vi.mock('../context/KeycloakContext', () => ({
  useKeycloak: vi.fn()
}))

vi.mock('../misc/MoviesApi')

function movie(overrides = {}) {
  return {
    imdbId: 'tt123',
    title: 'Some Movie',
    director: 'Some Director',
    year: '2020',
    poster: 'poster.jpg',
    comments: [],
    ...overrides
  }
}

function renderDetail() {
  return render(
    <Routes>
      <Route path='/movies/:id' element={<MovieDetail />} />
    </Routes>,
    { initialRoute: '/movies/tt123' }
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  useKeycloak.mockReturnValue(makeAuthenticatedUser())
  moviesApi.getMovie.mockResolvedValue({ data: movie() })
})

describe('MovieDetail', () => {
  it('fetches and renders the movie', async () => {
    renderDetail()

    expect(await screen.findByText('Some Movie')).toBeInTheDocument()
    expect(screen.getByText('tt123')).toBeInTheDocument()
    expect(moviesApi.getMovie).toHaveBeenCalledWith('tt123')
  })

  it('renders existing comments', async () => {
    moviesApi.getMovie.mockResolvedValue({
      data: movie({
        comments: [
          {
            username: 'alice',
            avatar: 'avatar1',
            text: 'Very good!',
            timestamp: '2024-01-02T10:15:30Z'
          }
        ]
      })
    })

    renderDetail()

    expect(await screen.findByText('Very good!')).toBeInTheDocument()
    expect(screen.getByText('alice')).toBeInTheDocument()
  })

  it('does not allow commenting when unauthenticated', async () => {
    useKeycloak.mockReturnValue(makeKeycloakValue({ authenticated: false }))

    renderDetail()

    await screen.findByText('Some Movie')
    expect(screen.getByPlaceholderText('Tell us more about ...')).toBeDisabled()
    expect(
      screen.getByText('To add a comment you must be logged in')
    ).toBeInTheDocument()
  })

  it('posts a new comment and renders it', async () => {
    moviesApi.addMovieComment.mockResolvedValue({
      data: movie({
        comments: [
          {
            username: 'alice',
            avatar: 'alice',
            text: 'Awesome',
            timestamp: '2024-01-02T10:15:30Z'
          }
        ]
      })
    })

    renderDetail()

    await screen.findByText('Some Movie')
    await userEvent.type(
      screen.getByPlaceholderText('Tell us more about ...'),
      'Awesome'
    )
    await userEvent.click(screen.getByRole('button', { name: /submit/i }))

    await waitFor(() => {
      expect(moviesApi.addMovieComment).toHaveBeenCalledWith(
        'tt123',
        { text: 'Awesome' },
        'token'
      )
    })
    expect(await screen.findByText('Awesome')).toBeInTheDocument()
  })

  it('handles a missing movie silently', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    moviesApi.getMovie.mockRejectedValue({ message: 'Not Found' })

    renderDetail()

    await waitFor(() => {
      expect(moviesApi.getMovie).toHaveBeenCalled()
      expect(screen.queryByText('Some Movie')).not.toBeInTheDocument()
    })
    console.log.mockRestore()
  })
})
