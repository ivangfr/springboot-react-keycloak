import { useEffect, useState } from 'react'
import { Box, Container, Grid, LoadingOverlay } from '@mantine/core'
import { useParams } from 'react-router-dom'
import { useKeycloak } from '../context/KeycloakContext'
import { handleLogError } from '../misc/Helpers'
import { moviesApi } from '../misc/MoviesApi'
import MovieCard from '../home/MovieCard'
import MovieComments from './MovieComments'
import MovieCommentForm from './MovieCommentForm'

function MovieDetail() {
  const [movie, setMovie] = useState(null)
  const [commentText, setCommentText] = useState('')

  const { authenticated, token } = useKeycloak()
  const { id } = useParams()

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const response = await moviesApi.getMovie(id)
        setMovie(response.data)
      } catch (error) {
        handleLogError(error)
      }
    }
    fetchMovie()
  }, [id])

  const handleChange = (e) => {
    if (e.target.id === 'commentText') {
      setCommentText(e.target.value)
    }
  }

  const handleAddComment = async () => {
    if (!commentText) {
      return
    }

    const comment = { text: commentText }
    try {
      const response = await moviesApi.addMovieComment(
        movie.imdbId,
        comment,
        token
      )
      setMovie(response.data)
      setCommentText('')
    } catch (error) {
      handleLogError(error)
    }
  }

  return (
    <Container size='lg' mt='md'>
      <Box pos='relative' mih={200}>
        <LoadingOverlay visible={!movie} />
        {movie && (
          <Grid gutter='lg'>
            <Grid.Col span={{ base: 12, md: 5 }}>
              <MovieCard movie={movie} link={false} />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 7 }}>
              <MovieCommentForm
                authenticated={authenticated}
                commentText={commentText}
                handleAddComment={handleAddComment}
                handleChange={handleChange}
              />
              <MovieComments comments={movie.comments} />
            </Grid.Col>
          </Grid>
        )}
      </Box>
    </Container>
  )
}

export default MovieDetail
