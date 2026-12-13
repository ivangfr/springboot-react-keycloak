import { Box, Center } from '@mantine/core'
import MovieCard from '../home/MovieCard'

function CompleteStep({ movie }) {
  return (
    <Center>
      <Box w={300}>
        <MovieCard movie={movie} link={false} />
      </Box>
    </Center>
  )
}

export default CompleteStep
