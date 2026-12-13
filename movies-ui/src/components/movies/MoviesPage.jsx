import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Container, Grid, Paper, Stack, Title } from '@mantine/core'
import { IconMovie } from '@tabler/icons-react'
import { useKeycloak } from '../context/KeycloakContext'
import { handleLogError } from '../misc/Helpers'
import { moviesApi } from '../misc/MoviesApi'
import MoviesForm from './MoviesForm'
import MoviesTable from './MoviesTable'
import ConfirmationModal from '../misc/ConfirmationModal'

const formInitialState = {
  imdbId: '',
  title: '',
  director: '',
  year: '',
  poster: '',

  imdbIdError: false,
  titleError: false,
  directorError: false,
  yearError: false
}

const modalInitialState = {
  isOpen: false,
  header: '',
  content: '',
  onAction: null,
  onClose: null
}

function MoviesPage() {
  const [movies, setMovies] = useState([])
  const [form, setForm] = useState({ ...formInitialState })
  const [modal, setModal] = useState({ ...modalInitialState })
  const [movieToBeDeleted, setMovieToBeDeleted] = useState(null)

  const { isAdmin, token } = useKeycloak()

  useEffect(() => {
    handleGetMovies()
  }, [])

  const handleChange = (e) => {
    const { id, value } = e.target
    setForm((prevForm) => ({ ...prevForm, [id]: value }))
  }

  const handleGetMovies = async () => {
    try {
      const response = await moviesApi.getMovies()
      setMovies(response.data)
    } catch (error) {
      handleLogError(error)
    }
  }

  const handleSaveMovie = async () => {
    if (!isValidForm()) {
      return
    }

    const { imdbId, title, director, year, poster } = form
    const movie = { imdbId, title, director, year, poster }
    try {
      await moviesApi.saveMovie(movie, token)
      clearForm()
      handleGetMovies()
    } catch (error) {
      handleLogError(error)
    }
  }

  const handleDeleteMovie = (movie) => {
    setMovieToBeDeleted(movie)
    setModal({
      isOpen: true,
      header: 'Delete Movie',
      content: `Would you like to delete movie '${movie.title}'?`,
      onAction: handleActionModal,
      onClose: handleCloseModal
    })
  }

  const handleEditMovie = (movie) => {
    setForm({
      imdbId: movie.imdbId,
      title: movie.title,
      director: movie.director,
      year: movie.year,
      poster: movie.poster,
      imdbIdError: false,
      titleError: false,
      directorError: false,
      yearError: false
    })
  }

  const clearForm = () => {
    setForm({ ...formInitialState })
  }

  const isValidForm = () => {
    const imdbIdError = form.imdbId.trim() === ''
    const titleError = form.title.trim() === ''
    const directorError = form.director.trim() === ''
    const yearError = form.year.trim() === ''

    setForm((prevForm) => ({
      ...prevForm,
      imdbIdError,
      titleError,
      directorError,
      yearError
    }))

    return !(imdbIdError || titleError || directorError || yearError)
  }

  const handleActionModal = async (response, movie) => {
    if (response) {
      try {
        await moviesApi.deleteMovie(movie.imdbId, token)
        handleGetMovies()
      } catch (error) {
        handleLogError(error)
      }
    }
    handleCloseModal()
  }

  const handleCloseModal = () => {
    setModal({ ...modalInitialState })
    setMovieToBeDeleted(null)
  }

  if (!isAdmin) {
    return <Navigate to='/' />
  }

  return (
    <Container size='xl' mt='md'>
      <Grid gutter='lg'>
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Paper withBorder p='md' radius='md'>
            <Stack gap='sm'>
              <Title order={3}>
                <IconMovie
                  size={24}
                  style={{ marginRight: 8, verticalAlign: 'middle' }}
                />
                Movies
              </Title>
              <MoviesForm
                form={form}
                handleChange={handleChange}
                handleSaveMovie={handleSaveMovie}
                clearForm={clearForm}
              />
            </Stack>
          </Paper>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 8 }}>
          <MoviesTable
            movies={movies}
            handleDeleteMovie={handleDeleteMovie}
            handleEditMovie={handleEditMovie}
          />
        </Grid.Col>
      </Grid>

      <ConfirmationModal modal={modal} movie={movieToBeDeleted} />
    </Container>
  )
}

export default MoviesPage
