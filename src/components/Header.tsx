/** @jsx jsx */
import { jsx } from 'hono/jsx'

export default function Header() {
  return (
    <header >
      <a href="/">Завантажити</a>
      <a href="/image-feed">Стрічка зображень</a>
    </header>
  )
}
