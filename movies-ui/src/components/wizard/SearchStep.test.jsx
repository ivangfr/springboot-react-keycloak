import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '../../test-utils'
import SearchStep from './SearchStep'

const movie = {
  imdbId: 'tt123',
  title: 'Resident Evil',
  director: 'Paul W.S. Anderson',
  year: '2002'
}

function makeProps(overrides = {}) {
  return {
    searchText: '',
    isLoading: false,
    movies: [],
    selectedMovie: null,
    handleChange: vi.fn(),
    handleSearchMovies: vi.fn(),
    handleTableSelection: vi.fn(),
    ...overrides
  }
}

describe('SearchStep', () => {
  it('disables Search when the text is blank', () => {
    render(<SearchStep {...makeProps()} />)

    expect(screen.getByRole('button', { name: /search/i })).toBeDisabled()
  })

  it('enables Search when text is present', () => {
    render(<SearchStep {...makeProps({ searchText: 'Resident' })} />)

    expect(screen.getByRole('button', { name: /search/i })).not.toBeDisabled()
  })

  it('submits the search form', async () => {
    const handleSearchMovies = vi.fn()
    render(
      <SearchStep
        {...makeProps({ searchText: 'Resident', handleSearchMovies })}
      />
    )

    await userEvent.click(screen.getByRole('button', { name: /search/i }))

    expect(handleSearchMovies).toHaveBeenCalledTimes(1)
  })

  it('calls handleChange when typing', async () => {
    const handleChange = vi.fn()
    render(<SearchStep {...makeProps({ handleChange })} />)

    await userEvent.type(
      screen.getByPlaceholderText('Search for a movie title ...'),
      'R'
    )

    expect(handleChange).toHaveBeenCalled()
  })

  it('renders movies and calls handleTableSelection on row click', async () => {
    const handleTableSelection = vi.fn()
    render(
      <SearchStep {...makeProps({ movies: [movie], handleTableSelection })} />
    )

    expect(screen.getByText('tt123')).toBeInTheDocument()
    expect(screen.getByText('Resident Evil')).toBeInTheDocument()

    await userEvent.click(screen.getByText('Resident Evil'))

    expect(handleTableSelection).toHaveBeenCalledWith(movie)
  })
})
