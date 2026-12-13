import { screen, waitFor } from '@testing-library/react'
import { render } from '../../test-utils'
import Home from './Home'
import { moviesApi } from '../misc/MoviesApi'

vi.mock('../misc/MoviesApi')

beforeEach(() => {
  vi.clearAllMocks()
})

describe('Home', () => {
  it('fetches and renders movies on mount', async () => {
    moviesApi.getMovies.mockResolvedValue({
      data: [
        {
          imdbId: 'tt111',
          title: 'Alpha',
          director: 'A',
          year: '2020',
          poster: ''
        }
      ]
    })

    render(<Home />)

    await waitFor(() => {
      expect(moviesApi.getMovies).toHaveBeenCalledTimes(1)
      expect(screen.getByText('Alpha')).toBeInTheDocument()
    })
  })

  it('shows "No movies" when the API returns an empty list', async () => {
    moviesApi.getMovies.mockResolvedValue({ data: [] })

    render(<Home />)

    expect(await screen.findByText('No movies')).toBeInTheDocument()
  })

  it('handles API errors silently and shows "No movies"', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    moviesApi.getMovies.mockRejectedValue({ message: 'Network Error' })

    render(<Home />)

    await waitFor(() => {
      expect(moviesApi.getMovies).toHaveBeenCalled()
      expect(screen.getByText('No movies')).toBeInTheDocument()
    })
    expect(console.log).toHaveBeenCalledWith('Network Error')
    console.log.mockRestore()
  })
})
