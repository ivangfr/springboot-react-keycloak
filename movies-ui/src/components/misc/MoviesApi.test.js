const { mockInstance } = vi.hoisted(() => ({
  mockInstance: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
    interceptors: {
      response: {
        use: vi.fn()
      }
    }
  }
}))

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => mockInstance)
  }
}))

import { moviesApi } from './MoviesApi'

const token = 'jwt-token'
const authHeader = { Authorization: `Bearer ${token}` }

beforeEach(() => {
  vi.clearAllMocks()
})

describe('moviesApi', () => {
  it('getMovies gets /api/movies', () => {
    moviesApi.getMovies()
    expect(mockInstance.get).toHaveBeenCalledWith('/api/movies')
  })

  it('getMovie gets /api/movies/{imdbId}', () => {
    moviesApi.getMovie('tt123')
    expect(mockInstance.get).toHaveBeenCalledWith('/api/movies/tt123')
  })

  it('saveMovie posts the movie with a bearer token', () => {
    const movie = { imdbId: 'tt123', title: 'Some Movie' }

    moviesApi.saveMovie(movie, token)

    expect(mockInstance.post).toHaveBeenCalledWith('/api/movies', movie, {
      headers: authHeader
    })
  })

  it('deleteMovie deletes /api/movies/{imdbId} with a bearer token', () => {
    moviesApi.deleteMovie('tt123', token)

    expect(mockInstance.delete).toHaveBeenCalledWith('/api/movies/tt123', {
      headers: authHeader
    })
  })

  it('addMovieComment posts the comment with a bearer token', () => {
    const comment = { text: 'Very good!' }

    moviesApi.addMovieComment('tt123', comment, token)

    expect(mockInstance.post).toHaveBeenCalledWith(
      '/api/movies/tt123/comments',
      comment,
      { headers: authHeader }
    )
  })

  it('getUserExtrasMe gets /api/userextras/me with a bearer token', () => {
    moviesApi.getUserExtrasMe(token)

    expect(mockInstance.get).toHaveBeenCalledWith('/api/userextras/me', {
      headers: authHeader
    })
  })

  it('saveUserExtrasMe posts the user extra with a bearer token', () => {
    const userExtra = { avatar: 'avatar1' }

    moviesApi.saveUserExtrasMe(token, userExtra)

    expect(mockInstance.post).toHaveBeenCalledWith(
      '/api/userextras/me',
      userExtra,
      { headers: authHeader }
    )
  })
})
