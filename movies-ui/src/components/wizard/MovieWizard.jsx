import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  Button,
  Container,
  Grid,
  Group,
  Paper,
  Stepper,
  Title
} from '@mantine/core'
import { IconFlag, IconMovie, IconSearch } from '@tabler/icons-react'
import { useKeycloak } from '../context/KeycloakContext'
import { handleLogError } from '../misc/Helpers'
import { moviesApi } from '../misc/MoviesApi'
import { omdbApi } from '../misc/OmdbApi'
import CompleteStep from './CompleteStep'
import FormStep from './FormStep'
import SearchStep from './SearchStep'

function MovieWizard() {
  const [step, setStep] = useState(1)

  // Search Step
  const [isLoading, setIsLoading] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [movies, setMovies] = useState([])
  const [selectedMovie, setSelectedMovie] = useState(null)

  // Form Step
  const [imdbId, setImdbId] = useState('')
  const [title, setTitle] = useState('')
  const [director, setDirector] = useState('')
  const [year, setYear] = useState('')
  const [poster, setPoster] = useState('')
  const [imdbIdError, setImdbIdError] = useState(false)
  const [titleError, setTitleError] = useState(false)
  const [directorError, setDirectorError] = useState(false)
  const [yearError, setYearError] = useState(false)

  const navigate = useNavigate()
  const { isAdmin, token } = useKeycloak()

  const handlePreviousStep = () => {
    if (step === 2) {
      setImdbIdError(false)
      setTitleError(false)
      setDirectorError(false)
      setYearError(false)
    }
    setStep(step > 1 ? step - 1 : step)
  }

  const handleNextStep = () => {
    if (step === 2 && !isValidForm()) {
      return
    }
    setStep(step < 3 ? step + 1 : step)
  }

  const handleChange = (e) => {
    const { id, value } = e.target
    if (id === 'searchText') {
      setSearchText(value)
    } else if (id === 'imdbId') {
      setImdbId(value)
    } else if (id === 'title') {
      setTitle(value)
    } else if (id === 'director') {
      setDirector(value)
    } else if (id === 'year') {
      setYear(value)
    } else if (id === 'poster') {
      setPoster(value)
    }
  }

  const handleTableSelection = (movie) => {
    if (movie && selectedMovie && movie.imdbId === selectedMovie.imdbId) {
      setSelectedMovie(null)
      setImdbId('')
      setTitle('')
      setDirector('')
      setYear('')
      setPoster('')
    } else {
      setSelectedMovie(movie)
      setImdbId(movie.imdbId)
      setTitle(movie.title)
      setDirector(movie.director)
      setYear(movie.year)
      setPoster(movie.poster)
    }
  }

  const handleSearchMovies = async () => {
    try {
      setIsLoading(true)
      const response = await omdbApi.getMovies(searchText)
      const moviesArr = []
      const { Error } = response.data
      if (Error) {
        console.log(Error)
      } else {
        moviesArr.push({
          imdbId: response.data.imdbID,
          title: response.data.Title,
          director: response.data.Director,
          year: response.data.Year,
          poster: response.data.Poster
        })
      }
      setMovies(moviesArr)
    } catch (error) {
      handleLogError(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateMovie = async () => {
    const movie = { imdbId, title, director, year, poster }
    try {
      await moviesApi.saveMovie(movie, token)
      navigate('/home')
    } catch (error) {
      handleLogError(error)
    }
  }

  const isValidForm = () => {
    const imdbIdError = imdbId.trim() === ''
    const titleError = title.trim() === ''
    const directorError = director.trim() === ''
    const yearError = year.trim() === ''

    setImdbIdError(imdbIdError)
    setTitleError(titleError)
    setDirectorError(directorError)
    setYearError(yearError)

    return !(imdbIdError || titleError || directorError || yearError)
  }

  if (!isAdmin) {
    return <Navigate to='/' />
  }

  let stepContent = null
  if (step === 1) {
    stepContent = (
      <SearchStep
        searchText={searchText}
        isLoading={isLoading}
        movies={movies}
        selectedMovie={selectedMovie}
        handleChange={handleChange}
        handleSearchMovies={handleSearchMovies}
        handleTableSelection={handleTableSelection}
      />
    )
  } else if (step === 2) {
    stepContent = (
      <FormStep
        imdbId={imdbId}
        title={title}
        director={director}
        year={year}
        poster={poster}
        imdbIdError={imdbIdError}
        titleError={titleError}
        directorError={directorError}
        yearError={yearError}
        handleChange={handleChange}
      />
    )
  } else if (step === 3) {
    stepContent = (
      <CompleteStep movie={{ imdbId, title, director, year, poster }} />
    )
  }

  return (
    <Container size='lg' mt='md'>
      <Grid gutter='lg'>
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Paper withBorder p='md' radius='md'>
            <Title order={4} mb='md'>
              Movie Wizard
            </Title>
            <Stepper active={step - 1} orientation='vertical' size='sm'>
              <Stepper.Step
                icon={<IconSearch size={18} />}
                label='Search'
                description='Search movie'
              />
              <Stepper.Step
                icon={<IconMovie size={18} />}
                label='Movie'
                description='Movie Form'
              />
              <Stepper.Step
                icon={<IconFlag size={18} />}
                label='Complete'
                description='Preview and complete'
              />
            </Stepper>
            <Group grow mt='md'>
              <Button
                variant='default'
                disabled={step === 1}
                onClick={handlePreviousStep}
              >
                Back
              </Button>
              <Button disabled={step === 3} onClick={handleNextStep}>
                Next
              </Button>
            </Group>
            {step === 3 && (
              <Button fullWidth mt='md' onClick={handleCreateMovie}>
                Create
              </Button>
            )}
          </Paper>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 8 }}>{stepContent}</Grid.Col>
      </Grid>
    </Container>
  )
}

export default MovieWizard
