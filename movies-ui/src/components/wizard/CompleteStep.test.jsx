import { screen } from '@testing-library/react'
import { render } from '../../test-utils'
import CompleteStep from './CompleteStep'

describe('CompleteStep', () => {
  it('renders the movie preview', () => {
    render(
      <CompleteStep
        movie={{
          imdbId: 'tt123',
          title: 'Resident Evil',
          director: 'Paul W.S. Anderson',
          year: '2002',
          poster: 'poster.jpg'
        }}
      />
    )

    expect(screen.getByText('Resident Evil')).toBeInTheDocument()
    expect(screen.getByText('tt123')).toBeInTheDocument()
    expect(screen.getByText('Paul W.S. Anderson')).toBeInTheDocument()
    expect(screen.getByText('2002')).toBeInTheDocument()
  })
})
