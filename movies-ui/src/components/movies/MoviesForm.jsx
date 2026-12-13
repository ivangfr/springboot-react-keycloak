import { Button, Group, Stack, TextInput } from '@mantine/core'

function MoviesForm({ form, handleChange, handleSaveMovie, clearForm }) {
  return (
    <Stack gap='sm'>
      <TextInput
        label='ImdbID *'
        id='imdbId'
        name='imdbId'
        onChange={handleChange}
        value={form.imdbId}
        error={form.imdbIdError && 'Required'}
      />
      <TextInput
        label='Title *'
        id='title'
        name='title'
        onChange={handleChange}
        value={form.title}
        error={form.titleError && 'Required'}
      />
      <TextInput
        label='Director *'
        id='director'
        name='director'
        onChange={handleChange}
        value={form.director}
        error={form.directorError && 'Required'}
      />
      <TextInput
        label='Year *'
        id='year'
        name='year'
        onChange={handleChange}
        value={form.year}
        error={form.yearError && 'Required'}
      />
      <TextInput
        label='Poster'
        id='poster'
        name='poster'
        onChange={handleChange}
        value={form.poster}
      />
      <Group grow mt='sm'>
        <Button variant='default' onClick={clearForm}>
          Cancel
        </Button>
        <Button onClick={handleSaveMovie}>Save</Button>
      </Group>
    </Stack>
  )
}

export default MoviesForm
