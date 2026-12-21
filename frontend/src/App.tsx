import { Badge, Container, Group, Title } from '@mantine/core'

import { useGetHealth } from './api/generated/system/system'

export default function App() {
  const health = useGetHealth()
  const status =
    health.data?.status === 200
      ? health.data.data.status
      : health.isPending
        ? 'loading'
        : 'unavailable'

  return (
    <Container py="xl">
      <Group justify="space-between">
        <Title order={1}>Запись на звонок</Title>
        <Badge color={status === 'ok' ? 'green' : 'gray'}>API: {status}</Badge>
      </Group>
    </Container>
  )
}
