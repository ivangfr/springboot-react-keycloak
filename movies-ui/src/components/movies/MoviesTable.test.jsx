import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '../../test-utils'
import MoviesTable from './MoviesTable'

const movies = [
  {
    imdbId: 'tt111',
    title: 'Alpha',
    director: 'Director A',
    year: '2020',
    poster: 'https://example.com/alpha.jpg'
  },
  {
    imdbId: 'tt222',
    title: 'Beta',
    director: 'Director B',
    year: '2021',
    poster: ''
  }
]

function makeProps(overrides = {}) {
  return {
    movies: [],
    handleDeleteMovie: vi.fn(),
    handleEditMovie: vi.fn(),
    ...overrides
  }
}

describe('MoviesTable', () => {
  it('shows "No movies" when the list is empty', () => {
    render(<MoviesTable {...makeProps()} />)
    expect(screen.getByText('No movies')).toBeInTheDocument()
  })

  it('renders a row per movie', () => {
    render(<MoviesTable {...makeProps({ movies })} />)

    expect(screen.getByText('tt111')).toBeInTheDocument()
    expect(screen.getByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText('Director A')).toBeInTheDocument()
    expect(screen.getByText('2020')).toBeInTheDocument()
    expect(screen.getByText('tt222')).toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
  })

  it('falls back to the default poster when missing', () => {
    render(<MoviesTable {...makeProps({ movies })} />)

    expect(screen.getByAltText('Beta')).toHaveAttribute(
      'src',
      '/images/movie-poster.jpg'
    )
  })

  it('calls handleDeleteMovie with the movie', async () => {
    const handleDeleteMovie = vi.fn()
    render(<MoviesTable {...makeProps({ movies, handleDeleteMovie })} />)

    await userEvent.click(screen.getAllByLabelText('Delete movie')[0])

    expect(handleDeleteMovie).toHaveBeenCalledWith(movies[0])
  })

  it('calls handleEditMovie with the movie', async () => {
    const handleEditMovie = vi.fn()
    render(<MoviesTable {...makeProps({ movies, handleEditMovie })} />)

    await userEvent.click(screen.getAllByLabelText('Edit movie')[1])

    expect(handleEditMovie).toHaveBeenCalledWith(movies[1])
  })
})
