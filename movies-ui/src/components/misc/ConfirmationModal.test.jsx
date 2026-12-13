import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '../../test-utils'
import ConfirmationModal from './ConfirmationModal'

const movie = { imdbId: 'tt123', title: 'Some Movie' }

function makeModal(overrides = {}) {
  return {
    isOpen: true,
    header: 'Delete Movie',
    content: "Would you like to delete movie 'Some Movie'?",
    onClose: vi.fn(),
    onAction: vi.fn(),
    ...overrides
  }
}

describe('ConfirmationModal', () => {
  it('renders the header and content when open', () => {
    render(<ConfirmationModal modal={makeModal()} movie={movie} />)

    expect(screen.getByText('Delete Movie')).toBeInTheDocument()
    expect(
      screen.getByText("Would you like to delete movie 'Some Movie'?")
    ).toBeInTheDocument()
  })

  it('calls onAction(false) when No is clicked', async () => {
    const modal = makeModal()
    render(<ConfirmationModal modal={modal} movie={movie} />)

    await userEvent.click(screen.getByRole('button', { name: 'No' }))

    expect(modal.onAction).toHaveBeenCalledWith(false)
  })

  it('calls onAction(true, movie) when Yes is clicked', async () => {
    const modal = makeModal()
    render(<ConfirmationModal modal={modal} movie={movie} />)

    await userEvent.click(screen.getByRole('button', { name: 'Yes' }))

    expect(modal.onAction).toHaveBeenCalledWith(true, movie)
  })
})
