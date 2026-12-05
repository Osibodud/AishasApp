import { Link } from 'react-router'

export default function NotFound() {
  return (
    <main>
      <h1>Page not found</h1>
      <Link to="/">Back to start</Link>
    </main>
  )
}
