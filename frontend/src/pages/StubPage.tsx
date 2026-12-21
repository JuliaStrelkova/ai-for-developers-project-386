import { Container, Text, Title } from '@mantine/core'

export default function StubPage({ title, text }: { title: string; text: string }) {
  return (
    <Container size="lg" py={56}>
      <Title order={2} mb="sm">
        {title}
      </Title>
      <Text c="dimmed">{text}</Text>
    </Container>
  )
}
