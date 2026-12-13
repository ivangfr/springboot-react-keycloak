import { Button, Group, Paper, Table, TextInput } from '@mantine/core'
import { IconSearch } from '@tabler/icons-react'

function SearchStep({
  searchText,
  isLoading,
  movies,
  selectedMovie,
  handleChange,
  handleSearchMovies,
  handleTableSelection
}) {
  const movieList = (movies || []).map((movie) => {
    const active =
      movie && selectedMovie && movie.imdbId === selectedMovie.imdbId
    return (
      <Table.Tr
        key={movie.imdbId}
        onClick={() => handleTableSelection(movie)}
        style={{ cursor: 'pointer' }}
        bg={active ? 'var(--mantine-color-blue-0)' : undefined}
      >
        <Table.Td>{movie.imdbId}</Table.Td>
        <Table.Td>{movie.title}</Table.Td>
        <Table.Td>{movie.director}</Table.Td>
        <Table.Td>{movie.year}</Table.Td>
      </Table.Tr>
    )
  })

  return (
    <Paper withBorder p='md' radius='md'>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleSearchMovies()
        }}
      >
        <Group align='flex-end'>
          <TextInput
            id='searchText'
            name='searchText'
            placeholder='Search for a movie title ...'
            value={searchText}
            onChange={handleChange}
            style={{ flex: 1 }}
          />
          <Button
            type='submit'
            leftSection={<IconSearch size={16} />}
            disabled={searchText.trim() === ''}
            loading={isLoading}
          >
            Search
          </Button>
        </Group>
      </form>

      <Table mt='md' highlightOnHover withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>ImdbID</Table.Th>
            <Table.Th>Title</Table.Th>
            <Table.Th>Director</Table.Th>
            <Table.Th>Year</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {movieList.length > 0 ? (
            movieList
          ) : (
            <Table.Tr>
              <Table.Td colSpan={4} />
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Paper>
  )
}

export default SearchStep
