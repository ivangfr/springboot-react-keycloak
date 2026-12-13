import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '../../test-utils'
import FormStep from './FormStep'

function makeProps(overrides = {}) {
  return {
    imdbId: '',
    title: '',
    director: '',
    year: '',
    poster: '',
    imdbIdError: false,
    titleError: false,
    directorError: false,
    yearError: false,
    handleChange: vi.fn(),
    ...overrides
  }
}

describe('FormStep', () => {
  it('renders all fields', () => {
    render(<FormStep {...makeProps()} />)

    expect(screen.getByLabelText('IMDB ID')).toBeInTheDocument()
    expect(screen.getByLabelText('Title')).toBeInTheDocument()
    expect(screen.getByLabelText('Director')).toBeInTheDocument()
    expect(screen.getByLabelText('Year')).toBeInTheDocument()
    expect(screen.getByLabelText('Poster')).toBeInTheDocument()
  })

  it('shows required errors when flags are set', () => {
    render(
      <FormStep
        {...makeProps({
          imdbIdError: true,
          titleError: true,
          directorError: true,
          yearError: true
        })}
      />
    )

    expect(screen.getAllByText('Required')).toHaveLength(4)
  })

  it('calls handleChange when a field changes', async () => {
    const handleChange = vi.fn()
    render(<FormStep {...makeProps({ handleChange })} />)

    await userEvent.type(screen.getByLabelText('Title'), 'A')

    expect(handleChange).toHaveBeenCalled()
  })
})
