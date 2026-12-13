import { Card, Image, Text } from '@mantine/core'
import { Link } from 'react-router-dom'

function MovieCard({ movie, link }) {
  const content = (
    <>
      <Card.Section>
        <Image
          src={movie.poster ? movie.poster : '/images/movie-poster.jpg'}
          alt={movie.title}
          fit='cover'
        />
      </Card.Section>
      <Text fw={700} ta='center' mt='sm'>
        {movie.title}
      </Text>
      <Text size='sm' c='dimmed'>
        imdbID: <strong>{movie.imdbId}</strong>
      </Text>
      <Text size='sm' c='dimmed'>
        Author: <strong>{movie.director}</strong>
      </Text>
      <Text size='sm' c='dimmed'>
        Year: <strong>{movie.year}</strong>
      </Text>
    </>
  )

  return (
    <Card
      withBorder
      shadow='sm'
      radius='md'
      padding='md'
      component={link ? Link : 'div'}
      to={link ? `/movies/${movie.imdbId}` : undefined}
      style={link ? { cursor: 'pointer' } : undefined}
    >
      {content}
    </Card>
  )
}

export default MovieCard
