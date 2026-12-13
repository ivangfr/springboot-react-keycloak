import { useEffect, useState } from 'react'
import { Box, Container, LoadingOverlay } from '@mantine/core'
import { handleLogError } from '../misc/Helpers'
import { moviesApi } from '../misc/MoviesApi'
import MovieList from './MovieList'

function Home() {
  const [isLoading, setIsLoading] = useState(true)
  const [movies, setMovies] = useState([])

  useEffect(() => {
    const fetchMovies = async () => {
      setIsLoading(true)
      try {
        const response = await moviesApi.getMovies()
        setMovies(response.data)
      } catch (error) {
        handleLogError(error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchMovies()
  }, [])

  return (
    <Container size='lg' mt='md'>
      <Box pos='relative' mih={200}>
        <LoadingOverlay visible={isLoading} />
        <MovieList movies={movies} />
      </Box>
    </Container>
  )
}

export default Home
