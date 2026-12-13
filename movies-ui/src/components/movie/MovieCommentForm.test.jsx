import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '../../test-utils'
import MovieCommentForm from './MovieCommentForm'

function makeProps(overrides = {}) {
  return {
    authenticated: true,
    commentText: '',
    handleAddComment: vi.fn(),
    handleChange: vi.fn(),
    ...overrides
  }
}

describe('MovieCommentForm', () => {
  it('disables the input and submit button when unauthenticated', () => {
    render(<MovieCommentForm {...makeProps({ authenticated: false })} />)

    expect(screen.getByPlaceholderText('Tell us more about ...')).toBeDisabled()
    expect(screen.getByRole('button', { name: /submit/i })).toBeDisabled()
    expect(
      screen.getByText('To add a comment you must be logged in')
    ).toBeInTheDocument()
  })

  it('disables submit when the comment is blank', () => {
    render(<MovieCommentForm {...makeProps({ commentText: '   ' })} />)

    expect(screen.getByRole('button', { name: /submit/i })).toBeDisabled()
  })

  it('enables submit when authenticated with text', () => {
    render(<MovieCommentForm {...makeProps({ commentText: 'Nice' })} />)

    expect(screen.getByRole('button', { name: /submit/i })).not.toBeDisabled()
  })

  it('calls handleAddComment on submit', async () => {
    const handleAddComment = vi.fn()
    render(
      <MovieCommentForm
        {...makeProps({ commentText: 'Nice', handleAddComment })}
      />
    )

    await userEvent.click(screen.getByRole('button', { name: /submit/i }))

    expect(handleAddComment).toHaveBeenCalledTimes(1)
  })

  it('does not call handleAddComment when unauthenticated', async () => {
    const handleAddComment = vi.fn()
    render(
      <MovieCommentForm
        {...makeProps({
          authenticated: false,
          commentText: 'Nice',
          handleAddComment
        })}
      />
    )

    await userEvent.click(screen.getByRole('button', { name: /submit/i }))

    expect(handleAddComment).not.toHaveBeenCalled()
  })

  it('calls handleChange when the input changes', async () => {
    const handleChange = vi.fn()
    render(<MovieCommentForm {...makeProps({ handleChange })} />)

    await userEvent.type(
      screen.getByPlaceholderText('Tell us more about ...'),
      'N'
    )

    expect(handleChange).toHaveBeenCalled()
  })
})
