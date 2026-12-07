import Link from 'next/link'

import { Container } from '@/components/ui/Container'
import { TrailDivider } from '@/components/ui/TrailDivider'

export default function NotFound() {
  return (
    <Container size="prose" className="py-24 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="display mt-3 text-2xl sm:text-3xl">Esta página no existe</h1>
      <TrailDivider className="mx-auto my-8 max-w-sm" />
      <Link href="/" className="link">
        Volver al inicio
      </Link>
    </Container>
  )
}
