import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Button,
  Center,
  Group,
  Image,
  Paper,
  Stack,
  Text,
  Title
} from '@mantine/core'
import { useKeycloak } from '../context/KeycloakContext'
import { getAvatarUrl, handleLogError } from '../misc/Helpers'
import { moviesApi } from '../misc/MoviesApi'

function UserSettings() {
  const [username, setUsername] = useState('')
  const [avatar, setAvatar] = useState('')
  const [originalAvatar, setOriginalAvatar] = useState('')
  const [imageLoading, setImageLoading] = useState(false)

  const navigate = useNavigate()
  const { token, updateAvatar } = useKeycloak()

  useEffect(() => {
    const fetchUserExtras = async () => {
      try {
        const response = await moviesApi.getUserExtrasMe(token)
        const { username, avatar } = response.data
        setUsername(username)
        setAvatar(avatar)
        setOriginalAvatar(avatar)
      } catch (error) {
        handleLogError(error)
      }
    }
    fetchUserExtras()
  }, [token])

  const handleShuffle = () => {
    setImageLoading(true)
    const newAvatar = username + Math.floor(Math.random() * 1000) + 1
    setAvatar(newAvatar)
  }

  const handleCancel = () => {
    navigate('/')
  }

  const handleSave = async () => {
    try {
      await updateAvatar(avatar)
      navigate('/')
    } catch (error) {
      handleLogError(error)
    }
  }

  return (
    <Center mt='xl'>
      <Paper withBorder p='xl' radius='md' w={330}>
        <Stack gap='sm'>
          <Title order={4}>Avatar</Title>
          <Center h={300}>
            {avatar ? (
              <Image
                src={getAvatarUrl(avatar)}
                onLoad={() => setImageLoading(false)}
                alt='user-avatar'
              />
            ) : (
              <Text c='dimmed'>No avatar</Text>
            )}
          </Center>
          <Button
            fullWidth
            onClick={handleShuffle}
            disabled={imageLoading}
            loading={imageLoading}
          >
            Shuffle
          </Button>
          <Group grow>
            <Button variant='default' onClick={handleCancel}>
              Cancel
            </Button>
            <Button disabled={originalAvatar === avatar} onClick={handleSave}>
              Save
            </Button>
          </Group>
        </Stack>
      </Paper>
    </Center>
  )
}

export default UserSettings
