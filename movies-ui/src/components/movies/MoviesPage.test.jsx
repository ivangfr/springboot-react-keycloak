import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  render,
  makeKeycloakValue,
  makeAuthenticatedAdmin,
  makeAuthenticatedUser
} from '../../test-utils'
import MoviesPage from './MoviesPage'
import { moviesApi } from '../misc/MoviesApi'
import { useKeycloak } from '../context/KeycloakContext'

vi.mock('../context/KeycloakContext', () => ({
  useKeycloak: vi.fn()
}))

vi.mock('../misc/MoviesApi')

const movie = {
  imdbId: 'tt111',
  title: 'Alpha',
  director: 'Director A',
  year: '2020',
  poster: 'poster.jpg'
}

beforeEach(() => {
  vi.clearAllMocks()
  useKeycloak.mockReturnValue(makeAuthenticatedAdmin())
  moviesApi.getMovies.mockResolvedValue({ data: [] })
  moviesApi.saveMovie.mockResolvedValue({ data: movie })
  moviesApi.deleteMovie.mockResolvedValue({ data: movie })
})

describe('MoviesPage', () => {
  it('redirects non-admin users and hides the admin UI', async () => {
    useKeycloak.mockReturnValue(makeAuthenticatedUser())

    render(<MoviesPage />)

    expect(screen.queryByLabelText('ImdbID *')).not.toBeInTheDocument()
    await waitFor(() => expect(moviesApi.getMovies).toHaveBeenCalled())
  })

  it('redirects unauthenticated users', async () => {
    useKeycloak.mockReturnValue(makeKeycloakValue())

    render(<MoviesPage />)

    expect(screen.queryByLabelText('ImdbID *')).not.toBeInTheDocument()
  })

  it('fetches and displays movies on mount', async () => {
    moviesApi.getMovies.mockResolvedValue({ data: [movie] })

    render(<MoviesPage />)

    expect(await screen.findByText('Alpha')).toBeInTheDocument()
    expect(moviesApi.getMovies).toHaveBeenCalledTimes(1)
  })

  it('shows "No movies" when the API returns an empty list', async () => {
    render(<MoviesPage />)

    expect(await screen.findByText('No movies')).toBeInTheDocument()
  })

  it('validates required fields before saving', async () => {
    render(<MoviesPage />)
    await screen.findByText('No movies')

    await userEvent.click(screen.getByRole('button', { name: /save/i }))

    expect(screen.getAllByText('Required')).toHaveLength(4)
    expect(moviesApi.saveMovie).not.toHaveBeenCalled()
  })

  it('saves a new movie and refreshes the list', async () => {
    render(<MoviesPage />)
    await screen.findByText('No movies')

    await userEvent.type(screen.getByLabelText('ImdbID *'), 'tt222')
    await userEvent.type(screen.getByLabelText('Title *'), 'Beta')
    await userEvent.type(screen.getByLabelText('Director *'), 'Director B')
    await userEvent.type(screen.getByLabelText('Year *'), '2021')
    await userEvent.type(screen.getByLabelText('Poster'), 'poster-b.jpg')

    await userEvent.click(screen.getByRole('button', { name: /save/i }))

    await waitFor(() => {
      expect(moviesApi.saveMovie).toHaveBeenCalledWith(
        {
          imdbId: 'tt222',
          title: 'Beta',
          director: 'Director B',
          year: '2021',
          poster: 'poster-b.jpg'
        },
        'token'
      )
    })
    await waitFor(() => expect(moviesApi.getMovies).toHaveBeenCalledTimes(2))
  })

  it('populates the form when a movie is edited', async () => {
    moviesApi.getMovies.mockResolvedValue({ data: [movie] })
    render(<MoviesPage />)
    await screen.findByText('Alpha')

    await userEvent.click(screen.getByLabelText('Edit movie'))

    expect(screen.getByLabelText('ImdbID *')).toHaveValue('tt111')
    expect(screen.getByLabelText('Title *')).toHaveValue('Alpha')
    expect(screen.getByLabelText('Director *')).toHaveValue('Director A')
    expect(screen.getByLabelText('Year *')).toHaveValue('2020')
    expect(screen.getByLabelText('Poster')).toHaveValue('poster.jpg')
  })

  it('deletes a movie after confirmation', async () => {
    moviesApi.getMovies.mockResolvedValue({ data: [movie] })
    render(<MoviesPage />)
    await screen.findByText('Alpha')

    await userEvent.click(screen.getByLabelText('Delete movie'))

    expect(await screen.findByText('Delete Movie')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Yes' }))

    await waitFor(() => {
      expect(moviesApi.deleteMovie).toHaveBeenCalledWith('tt111', 'token')
    })
    await waitFor(() => expect(moviesApi.getMovies).toHaveBeenCalledTimes(2))
  })

  it('does not delete a movie when the modal is dismissed', async () => {
    moviesApi.getMovies.mockResolvedValue({ data: [movie] })
    render(<MoviesPage />)
    await screen.findByText('Alpha')

    await userEvent.click(screen.getByLabelText('Delete movie'))
    expect(await screen.findByText('Delete Movie')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'No' }))

    expect(moviesApi.deleteMovie).not.toHaveBeenCalled()
  })

  it('handles API errors on mount silently', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    moviesApi.getMovies.mockRejectedValue({ message: 'Network Error' })

    render(<MoviesPage />)

    await waitFor(() => expect(moviesApi.getMovies).toHaveBeenCalled())
    expect(screen.getByText('No movies')).toBeInTheDocument()
    console.log.mockRestore()
  })
})
