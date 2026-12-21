import { Anchor, Badge, Loader, Text, Title } from '@mantine/core'
import { Link, useParams } from 'react-router'

import { useGetEventType } from '../api/generated/event-types/event-types'
import { formatDuration } from '../format'
import Page from '../Page'

export default function EventTypePage() {
  const { id = '' } = useParams()
  const query = useGetEventType(id)

  if (query.isPending) {
    return (
      <Page>
        <Loader />
      </Page>
    )
  }
  if (query.data?.status !== 200) {
    return (
      <Page>
        <Title order={2}>Тип события не найден</Title>
        <Text c="dimmed" mt="xs">
          Возможно, ссылка устарела.{' '}
          <Anchor component={Link} to="/book">
            Выбрать другой тип события
          </Anchor>
        </Text>
      </Page>
    )
  }

  const et = query.data.data
  return (
    <Page>
      <Title order={2}>{et.title}</Title>
      <Badge variant="light" mt="xs">
        {formatDuration(et.durationMinutes)}
      </Badge>
      {et.description && <Text mt="md">{et.description}</Text>}
      <Text c="dimmed" mt="xl">
        Скоро здесь будет календарь со свободными слотами.
      </Text>
    </Page>
  )
}
