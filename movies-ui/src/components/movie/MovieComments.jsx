import {
  Avatar,
  Divider,
  Group,
  ScrollArea,
  Stack,
  Text,
  Title
} from '@mantine/core'
import { formatTimestamp, getAvatarUrl } from '../misc/Helpers'

function MovieComments({ comments }) {
  return (
    <>
      <Title order={4} mt='md'>
        Comments
      </Title>
      <Divider my='sm' />
      <ScrollArea h={window.innerHeight - 360} type='auto'>
        <Stack gap='md' pr='sm'>
          {comments.map((comment, i) => (
            <Group key={comment.username + i} align='flex-start' wrap='nowrap'>
              <Avatar src={getAvatarUrl(comment.avatar)} radius='xl' />
              <Stack gap={2}>
                <Group gap='xs'>
                  <Text fw={600}>{comment.username}</Text>
                  <Text size='xs' c='dimmed'>
                    {formatTimestamp(comment.timestamp)}
                  </Text>
                </Group>
                <Text>{comment.text}</Text>
              </Stack>
            </Group>
          ))}
        </Stack>
      </ScrollArea>
    </>
  )
}

export default MovieComments
