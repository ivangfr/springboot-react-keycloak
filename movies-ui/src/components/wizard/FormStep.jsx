import { Paper, Stack, TextInput } from '@mantine/core'

function FormStep({
  imdbId,
  title,
  director,
  year,
  poster,
  imdbIdError,
  titleError,
  directorError,
  yearError,
  handleChange
}) {
  return (
    <Paper withBorder p='md' radius='md'>
      <Stack gap='sm'>
        <TextInput
          label='IMDB ID'
          id='imdbId'
          name='imdbId'
          onChange={handleChange}
          value={imdbId}
          error={imdbIdError && 'Required'}
        />
        <TextInput
          label='Title'
          id='title'
          name='title'
          onChange={handleChange}
          value={title}
          error={titleError && 'Required'}
        />
        <TextInput
          label='Director'
          id='director'
          name='director'
          onChange={handleChange}
          value={director}
          error={directorError && 'Required'}
        />
        <TextInput
          label='Year'
          id='year'
          name='year'
          onChange={handleChange}
          value={year}
          error={yearError && 'Required'}
        />
        <TextInput
          label='Poster'
          id='poster'
          name='poster'
          onChange={handleChange}
          value={poster}
        />
      </Stack>
    </Paper>
  )
}

export default FormStep
