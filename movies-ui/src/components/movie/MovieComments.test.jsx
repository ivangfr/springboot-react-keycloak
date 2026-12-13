import { screen } from '@testing-library/react'
import { render } from '../../test-utils'
import MovieComments from './MovieComments'

const comments = [
  {
    username: 'alice',
    avatar: 'avatar1',
    text: 'Very good!',
    timestamp: '2024-01-02T10:15:30Z'
  },
  {
    username: 'bob',
    avatar: 'bob',
    text: 'Nice',
    timestamp: '2024-01-03T10:15:30Z'
  }
]

describe('MovieComments', () => {
  it('renders the comments title', () => {
    render(<MovieComments comments={comments} />)
    expect(screen.getByText('Comments')).toBeInTheDocument()
  })

  it('renders each comment with username, text and timestamp', () => {
    render(<MovieComments comments={comments} />)

    expect(screen.getByText('alice')).toBeInTheDocument()
    expect(screen.getByText('Very good!')).toBeInTheDocument()
    expect(screen.getByText('bob')).toBeInTheDocument()
    expect(screen.getByText('Nice')).toBeInTheDocument()
    expect(screen.getAllByText(/2024/)).toHaveLength(2)
  })

  it('renders an avatar per comment using the avatar seed', () => {
    render(<MovieComments comments={comments} />)

    const avatars = screen.getAllByRole('img')
    expect(avatars).toHaveLength(2)
    expect(avatars[0]).toHaveAttribute(
      'src',
      'https://api.dicebear.com/6.x/avataaars/svg?seed=avatar1'
    )
  })

  it('renders an empty list gracefully', () => {
    render(<MovieComments comments={[]} />)

    expect(screen.getByText('Comments')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
