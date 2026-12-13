import {
  ActionIcon,
  Group,
  Image,
  ScrollArea,
  Table,
  Text
} from '@mantine/core'
import { IconPencil, IconTrash } from '@tabler/icons-react'

function MoviesTable({ movies, handleDeleteMovie, handleEditMovie }) {
  const movieList = (movies || []).map((movie) => (
    <Table.Tr key={movie.imdbId}>
      <Table.Td>
        <Group gap='xs' wrap='nowrap'>
          <ActionIcon
            color='red'
            variant='filled'
            radius='xl'
            size='sm'
            onClick={() => handleDeleteMovie(movie)}
            aria-label='Delete movie'
          >
            <IconTrash size={14} />
          </ActionIcon>
          <ActionIcon
            color='orange'
            variant='filled'
            radius='xl'
            size='sm'
            onClick={() => handleEditMovie(movie)}
            aria-label='Edit movie'
          >
            <IconPencil size={14} />
          </ActionIcon>
        </Group>
      </Table.Td>
      <Table.Td>{movie.imdbId}</Table.Td>
      <Table.Td>{movie.title}</Table.Td>
      <Table.Td>{movie.director}</Table.Td>
      <Table.Td>{movie.year}</Table.Td>
      <Table.Td>
        <Image
          src={movie.poster ? movie.poster : '/images/movie-poster.jpg'}
          alt={movie.title}
          w={60}
          h={80}
          fit='cover'
          radius='sm'
        />
      </Table.Td>
    </Table.Tr>
  ))

  return (
    <ScrollArea h={window.innerHeight - 120} type='auto'>
      <Table striped highlightOnHover withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th w={90} />
            <Table.Th>ImdbID</Table.Th>
            <Table.Th>Title</Table.Th>
            <Table.Th>Director</Table.Th>
            <Table.Th>Year</Table.Th>
            <Table.Th>Poster</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {movieList.length > 0 ? (
            movieList
          ) : (
            <Table.Tr>
              <Table.Td colSpan={6}>
                <Text ta='center' c='dimmed'>
                  No movies
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </ScrollArea>
  )
}

export default MoviesTable
