import { Box, Flex, Paper, Text } from '@mantine/core'
import MovieCard from './MovieCard'

function MovieList({ movies }) {
  if (!movies || movies.length === 0) {
    return (
      <Paper withBorder p='xl' radius='md'>
        <Text ta='center' c='dimmed'>
          No movies
        </Text>
      </Paper>
    )
  }

  return (
    <Flex wrap='wrap' justify='center' align='flex-start' gap='md'>
      {movies.map((movie) => (
        <Box key={movie.imdbId} w={{ base: '100%', xs: 260 }}>
          <MovieCard movie={movie} link />
        </Box>
      ))}
    </Flex>
  )
}

export default MovieList
