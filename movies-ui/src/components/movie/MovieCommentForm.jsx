import { Button, Group, Paper, Stack, Text, TextInput } from '@mantine/core'
import { IconSend } from '@tabler/icons-react'

function MovieCommentForm({
  authenticated,
  commentText,
  handleAddComment,
  handleChange
}) {
  const handleSubmit = (e) => {
    e.preventDefault()
    if (!authenticated || commentText.trim() === '') {
      return
    }
    handleAddComment()
  }

  return (
    <Paper withBorder p='md' radius='md'>
      <Stack gap='sm'>
        <Text fw={600}>Add a comment</Text>
        <form onSubmit={handleSubmit}>
          <Group align='flex-end' wrap='nowrap'>
            <TextInput
              id='commentText'
              name='commentText'
              value={commentText}
              placeholder='Tell us more about ...'
              onChange={handleChange}
              disabled={!authenticated}
              style={{ flex: 1 }}
            />
            <Button
              type='submit'
              disabled={!authenticated || commentText.trim() === ''}
              leftSection={<IconSend size={16} />}
            >
              Submit
            </Button>
          </Group>
        </form>
        {!authenticated && (
          <Text size='sm' c='dimmed'>
            To add a comment you must be logged in
          </Text>
        )}
      </Stack>
    </Paper>
  )
}

export default MovieCommentForm
