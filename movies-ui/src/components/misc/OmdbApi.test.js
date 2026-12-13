const { mockInstance } = vi.hoisted(() => ({
  mockInstance: {
    get: vi.fn()
  }
}))

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => mockInstance)
  }
}))

import { omdbApi } from './OmdbApi'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('omdbApi', () => {
  it('getMovies requests the movie by title with the configured API key', () => {
    omdbApi.getMovies('Inception')

    expect(mockInstance.get).toHaveBeenCalledTimes(1)
    const url = mockInstance.get.mock.calls[0][0]
    expect(url).toContain('apikey=')
    expect(url).toContain('t=Inception')
  })
})
