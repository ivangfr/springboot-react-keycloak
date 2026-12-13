import { getAvatarUrl, formatTimestamp, handleLogError } from './Helpers'

describe('getAvatarUrl', () => {
  it('builds a DiceBear avatar URL from the seed', () => {
    expect(getAvatarUrl('alice')).toBe(
      'https://api.dicebear.com/6.x/avataaars/svg?seed=alice'
    )
  })
})

describe('formatTimestamp', () => {
  it('returns an empty string for missing values', () => {
    expect(formatTimestamp(null)).toBe('')
    expect(formatTimestamp(undefined)).toBe('')
    expect(formatTimestamp('')).toBe('')
  })

  it('formats a valid timestamp', () => {
    const formatted = formatTimestamp('2024-01-02T10:15:30Z')
    expect(formatted).toContain('2024')
    expect(formatted.length).toBeGreaterThan(0)
  })
})

describe('handleLogError', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  afterEach(() => {
    console.log.mockRestore()
  })

  it('logs error.response.data when response is present', () => {
    const error = { response: { data: { message: 'Not Found' } } }
    handleLogError(error)
    expect(console.log).toHaveBeenCalledWith(error.response.data)
  })

  it('logs error.request when request is present but no response', () => {
    const error = { request: { url: '/api/movies' } }
    handleLogError(error)
    expect(console.log).toHaveBeenCalledWith(error.request)
  })

  it('logs error.message when neither response nor request is present', () => {
    const error = { message: 'Network Error' }
    handleLogError(error)
    expect(console.log).toHaveBeenCalledWith(error.message)
  })
})
