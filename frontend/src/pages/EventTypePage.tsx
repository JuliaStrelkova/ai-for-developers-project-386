import {
  Anchor,
  Badge,
  Button,
  Grid,
  Loader,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
  UnstyledButton,
} from '@mantine/core'
import { IconWorld } from '@tabler/icons-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'

import { useGetEventType, useListSlots } from '../api/generated/event-types/event-types'
import type { EventType, Owner, Slot } from '../api/generated/model'
import { useGetOwner } from '../api/generated/owner/owner'
import { formatDuration } from '../format'
import {
  addDays,
  dayKey,
  dayOfMonth,
  formatDay,
  formatTime,
  formatZone,
  weekdayIndex,
} from '../ownerTime'
import Page from '../Page'

export default function EventTypePage() {
  const { id = '' } = useParams()
  const eventType = useGetEventType(id)
  const owner = useGetOwner()
  const slots = useListSlots(id)

  if (eventType.isPending || owner.isPending || slots.isPending) {
    return (
      <Page>
        <Loader />
      </Page>
    )
  }
  if (eventType.data?.status !== 200) {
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
  if (owner.data?.status !== 200 || slots.data?.status !== 200) {
    return (
      <Page>
        <Text c="red">Не удалось загрузить расписание. Обновите страницу.</Text>
      </Page>
    )
  }

  return (
    <Page>
      <BookingScreen
        eventType={eventType.data.data}
        owner={owner.data.data}
        slots={slots.data.data}
      />
    </Page>
  )
}

function groupByDay(slots: Slot[], timeZone: string): Map<string, Slot[]> {
  const days = new Map<string, Slot[]>()
  for (const s of slots) {
    const day = dayKey(s.start, timeZone)
    days.set(day, [...(days.get(day) ?? []), s])
  }
  return days
}

function BookingScreen({
  eventType,
  owner,
  slots,
}: {
  eventType: EventType
  owner: Owner
  slots: Slot[]
}) {
  const tz = owner.timezone
  const slotsByDay = groupByDay(slots, tz)
  // Only draws the window's empty cells: which days are bookable comes from the server's slots.
  const [today] = useState(() => dayKey(new Date(), tz))
  const windowDays = Array.from({ length: owner.bookingWindowDays }, (_, i) => addDays(today, i))
  const firstAvailable = windowDays.find((d) => slotsByDay.has(d))

  const [pickedDay, setDay] = useState<string>()
  const [pickedStart, setStart] = useState<string>()
  const day = pickedDay ?? firstAvailable
  const daySlots = day ? (slotsByDay.get(day) ?? []) : []

  return (
    <Paper withBorder radius="lg">
      <Grid gap={0}>
        <Grid.Col span={{ base: 12, md: 3 }} p="lg">
          <Stack gap="xs" align="flex-start">
            <Text c="dimmed" size="sm">
              {owner.name}
            </Text>
            <Title order={3}>{eventType.title}</Title>
            {eventType.description && <Text size="sm">{eventType.description}</Text>}
            <Badge variant="light">{formatDuration(eventType.durationMinutes)}</Badge>
            <Text size="sm" c="dimmed">
              <IconWorld size={14} style={{ verticalAlign: 'middle' }} /> Время указано по часовому
              поясу {formatZone(tz)}
            </Text>
          </Stack>
        </Grid.Col>
        <Grid.Col
          span={{ base: 12, md: 5 }}
          p="lg"
          style={{ borderInline: '1px solid var(--mantine-color-gray-3)' }}
        >
          <DayGrid
            windowDays={windowDays}
            available={slotsByDay}
            selected={day}
            onSelect={(d) => {
              setDay(d)
              setStart(undefined)
            }}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 4 }} p="lg">
          {day ? (
            <Stack gap="xs">
              <Text fw={600}>{formatDay(day)}</Text>
              {daySlots.map((s) => (
                <Button
                  key={s.start}
                  variant={s.start === pickedStart ? 'filled' : 'outline'}
                  aria-pressed={s.start === pickedStart}
                  onClick={() => setStart(s.start)}
                >
                  {formatTime(s.start, tz)}
                </Button>
              ))}
            </Stack>
          ) : (
            <Text c="dimmed">
              В ближайшие {owner.bookingWindowDays} дней свободного времени нет.
            </Text>
          )}
        </Grid.Col>
      </Grid>
    </Paper>
  )
}

const weekdayLabels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

function DayGrid({
  windowDays,
  available,
  selected,
  onSelect,
}: {
  windowDays: string[]
  available: Map<string, Slot[]>
  selected?: string
  onSelect: (day: string) => void
}) {
  // Whole weeks, Monday first, so that every day sits under its weekday.
  const first = addDays(windowDays[0], -weekdayIndex(windowDays[0]))
  const last = windowDays[windowDays.length - 1]
  const cells: string[] = []
  for (let d = first; d <= last || weekdayIndex(d) !== 0; d = addDays(d, 1)) cells.push(d)
  const inWindow = new Set(windowDays)

  return (
    <SimpleGrid cols={7} spacing={6} verticalSpacing={6}>
      {weekdayLabels.map((w) => (
        <Text key={w} size="xs" c="dimmed" ta="center">
          {w}
        </Text>
      ))}
      {cells.map((d) => {
        if (!inWindow.has(d)) return <div key={d} />
        const enabled = available.has(d)
        const isSelected = d === selected
        return (
          <UnstyledButton
            key={d}
            disabled={!enabled}
            aria-pressed={isSelected}
            aria-label={formatDay(d)}
            onClick={() => onSelect(d)}
            ta="center"
            py={8}
            fw={enabled ? 600 : 400}
            c={isSelected ? 'white' : enabled ? 'orange.8' : 'gray.4'}
            bg={isSelected ? 'orange.6' : enabled ? 'orange.0' : undefined}
            style={{
              borderRadius: 'var(--mantine-radius-md)',
              cursor: enabled ? 'pointer' : 'default',
            }}
          >
            {dayOfMonth(d)}
          </UnstyledButton>
        )
      })}
    </SimpleGrid>
  )
}
