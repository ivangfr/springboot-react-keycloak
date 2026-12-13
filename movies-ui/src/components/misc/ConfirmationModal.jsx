import { Button, Group, Modal, Text } from '@mantine/core'

function ConfirmationModal({ modal, movie }) {
  const { isOpen, header, content, onClose, onAction } = modal
  return (
    <Modal
      opened={isOpen}
      onClose={onClose ?? (() => {})}
      title={header}
      centered
    >
      <Text>{content}</Text>
      <Group justify='flex-end' mt='lg'>
        <Button variant='default' color='red' onClick={() => onAction(false)}>
          No
        </Button>
        <Button color='green' onClick={() => onAction(true, movie)}>
          Yes
        </Button>
      </Group>
    </Modal>
  )
}

export default ConfirmationModal
