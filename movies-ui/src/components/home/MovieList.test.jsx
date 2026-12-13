import { screen } from '@testing-library/react'
import { render } from '../../test-utils'
import MovieList from './MovieList'

const movies = [
  { imdbId: 'tt111', title: 'Alpha', director: 'A', year: '2020', poster: '' },
  { imdbId: 'tt222', title: 'Beta', director: 'B', year: '2021', poster: '' }
]

describe('MovieList', () => {
  it('shows "No movies" when the list is empty', () => {
    render(<MovieList movies={[]} />)
    expect(screen.getByText('No movies')).toBeInTheDocument()
  })

  it('shows "No movies" when movies is undefined', () => {
    render(<MovieList movies={undefined} />)
    expect(screen.getByText('No movies')).toBeInTheDocument()
  })

  it('renders a card per movie', () => {
    render(<MovieList movies={movies} />)

    expect(screen.getByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
    expect(screen.getAllByRole('link')).toHaveLength(2)
  })
})
