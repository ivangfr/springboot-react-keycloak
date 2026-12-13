import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import {
  render,
  makeKeycloakValue,
  makeAuthenticatedAdmin,
  makeAuthenticatedUser
} from '../../test-utils'
import MovieWizard from './MovieWizard'
import { moviesApi } from '../misc/MoviesApi'
import { omdbApi } from '../misc/OmdbApi'
import { useKeycloak } from '../context/KeycloakContext'

vi.mock('../context/KeycloakContext', () => ({
  useKeycloak: vi.fn()
}))

vi.mock('../misc/MoviesApi')
vi.mock('../misc/OmdbApi')

const omdbMovie = {
  imdbID: 'tt123',
  Title: 'Resident Evil',
  Director: 'Paul W.S. Anderson',
  Year: '2002',
  Poster: 'poster.jpg'
}

function renderWizard() {
  return render(
    <Routes>
      <Route path='/wizard' element={<MovieWizard />} />
      <Route path='/home' element={<div>Home page</div>} />
    </Routes>,
    { initialRoute: '/wizard' }
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  useKeycloak.mockReturnValue(makeAuthenticatedAdmin())
  omdbApi.getMovies.mockResolvedValue({ data: omdbMovie })
  moviesApi.saveMovie.mockResolvedValue({ data: {} })
})

describe('MovieWizard', () => {
  it('redirects non-admin users', () => {
    useKeycloak.mockReturnValue(makeAuthenticatedUser())

    renderWizard()

    expect(
      screen.queryByPlaceholderText('Search for a movie title ...')
    ).not.toBeInTheDocument()
  })

  it('redirects unauthenticated users', () => {
    useKeycloak.mockReturnValue(makeKeycloakValue())

    renderWizard()

    expect(
      screen.queryByPlaceholderText('Search for a movie title ...')
    ).not.toBeInTheDocument()
  })

  it('starts on the search step with Back disabled', () => {
    renderWizard()

    expect(
      screen.getByPlaceholderText('Search for a movie title ...')
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /back/i })).toBeDisabled()
  })

  it('validates the form step before continuing', async () => {
    renderWizard()

    await userEvent.click(screen.getByRole('button', { name: /next/i }))
    expect(screen.getByLabelText('IMDB ID')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /next/i }))

    expect(screen.getAllByText('Required')).toHaveLength(4)
    expect(screen.getByLabelText('IMDB ID')).toBeInTheDocument()
  })

  it('searches OMDb, selects a movie, previews it and creates it', async () => {
    renderWizard()

    await userEvent.type(
      screen.getByPlaceholderText('Search for a movie title ...'),
      'Resident Evil'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))

    await waitFor(() =>
      expect(omdbApi.getMovies).toHaveBeenCalledWith('Resident Evil')
    )
    await userEvent.click(await screen.findByText('Resident Evil'))

    await userEvent.click(screen.getByRole('button', { name: /next/i }))

    expect(screen.getByLabelText('IMDB ID')).toHaveValue('tt123')
    expect(screen.getByLabelText('Title')).toHaveValue('Resident Evil')
    expect(screen.getByLabelText('Director')).toHaveValue('Paul W.S. Anderson')
    expect(screen.getByLabelText('Year')).toHaveValue('2002')

    await userEvent.click(screen.getByRole('button', { name: /next/i }))

    expect(screen.getByText('tt123')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create/i })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /create/i }))

    await waitFor(() => {
      expect(moviesApi.saveMovie).toHaveBeenCalledWith(
        {
          imdbId: 'tt123',
          title: 'Resident Evil',
          director: 'Paul W.S. Anderson',
          year: '2002',
          poster: 'poster.jpg'
        },
        'token'
      )
    })
    expect(await screen.findByText('Home page')).toBeInTheDocument()
  })

  it('goes back to the search step', async () => {
    renderWizard()

    await userEvent.click(screen.getByRole('button', { name: /next/i }))
    await userEvent.click(screen.getByRole('button', { name: /back/i }))

    expect(
      screen.getByPlaceholderText('Search for a movie title ...')
    ).toBeInTheDocument()
  })

  it('handles OMDb errors gracefully', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    omdbApi.getMovies.mockResolvedValue({
      data: { Error: 'Movie not found!' }
    })

    renderWizard()

    await userEvent.type(
      screen.getByPlaceholderText('Search for a movie title ...'),
      'Unknown'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))

    await waitFor(() =>
      expect(console.log).toHaveBeenCalledWith('Movie not found!')
    )
    expect(screen.queryByText('Resident Evil')).not.toBeInTheDocument()
    console.log.mockRestore()
  })
})
