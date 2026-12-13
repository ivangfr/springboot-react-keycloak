import { screen } from '@testing-library/react'
import { render } from '../../test-utils'
import MovieCard from './MovieCard'

const movie = {
  imdbId: 'tt123',
  title: 'Some Movie',
  director: 'Some Director',
  year: '2020',
  poster: 'https://example.com/poster.jpg'
}

describe('MovieCard', () => {
  it('renders movie fields', () => {
    render(<MovieCard movie={movie} link={false} />)

    expect(screen.getByText('Some Movie')).toBeInTheDocument()
    expect(screen.getByText('tt123')).toBeInTheDocument()
    expect(screen.getByText('Some Director')).toBeInTheDocument()
    expect(screen.getByText('2020')).toBeInTheDocument()
  })

  it('uses the movie poster when available', () => {
    render(<MovieCard movie={movie} link={false} />)

    expect(screen.getByAltText('Some Movie')).toHaveAttribute(
      'src',
      'https://example.com/poster.jpg'
    )
  })

  it('falls back to the default poster when the poster is missing', () => {
    render(<MovieCard movie={{ ...movie, poster: null }} link={false} />)

    expect(screen.getByAltText('Some Movie')).toHaveAttribute(
      'src',
      '/images/movie-poster.jpg'
    )
  })

  it('links to the movie detail page when link is true', () => {
    render(<MovieCard movie={movie} link />)

    expect(screen.getByRole('link')).toHaveAttribute('href', '/movies/tt123')
  })

  it('does not render a link when link is false', () => {
    render(<MovieCard movie={movie} link={false} />)

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
