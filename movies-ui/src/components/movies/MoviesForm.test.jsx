import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '../../test-utils'
import MoviesForm from './MoviesForm'

function makeForm(overrides = {}) {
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
    ...overrides
  }
}

function makeProps(overrides = {}) {
  return {
    form: makeForm(),
    handleChange: vi.fn(),
    handleSaveMovie: vi.fn(),
    clearForm: vi.fn(),
    ...overrides
  }
}

describe('MoviesForm', () => {
  it('renders all fields and buttons', () => {
    render(<MoviesForm {...makeProps()} />)

    expect(screen.getByLabelText('ImdbID *')).toBeInTheDocument()
    expect(screen.getByLabelText('Title *')).toBeInTheDocument()
    expect(screen.getByLabelText('Director *')).toBeInTheDocument()
    expect(screen.getByLabelText('Year *')).toBeInTheDocument()
    expect(screen.getByLabelText('Poster')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
  })

  it('shows required errors when the corresponding flags are set', () => {
    render(
      <MoviesForm
        {...makeProps({
          form: makeForm({
            imdbIdError: true,
            titleError: true,
            directorError: true,
            yearError: true
          })
        })}
      />
    )

    expect(screen.getAllByText('Required')).toHaveLength(4)
  })

  it('calls handleChange when a field changes', async () => {
    const handleChange = vi.fn()
    render(<MoviesForm {...makeProps({ handleChange })} />)

    await userEvent.type(screen.getByLabelText('Title *'), 'A')

    expect(handleChange).toHaveBeenCalled()
  })

  it('calls handleSaveMovie when Save is clicked', async () => {
    const handleSaveMovie = vi.fn()
    render(<MoviesForm {...makeProps({ handleSaveMovie })} />)

    await userEvent.click(screen.getByRole('button', { name: /save/i }))

    expect(handleSaveMovie).toHaveBeenCalledTimes(1)
  })

  it('calls clearForm when Cancel is clicked', async () => {
    const clearForm = vi.fn()
    render(<MoviesForm {...makeProps({ clearForm })} />)

    await userEvent.click(screen.getByRole('button', { name: /cancel/i }))

    expect(clearForm).toHaveBeenCalledTimes(1)
  })
})
