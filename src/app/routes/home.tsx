import { Link } from 'react-router'
import { useModules } from '../../features/guide'

/** Base & Placement: every module of the guide, in order. */
export default function Home() {
  const { modules, fallback } = useModules()
  if (!modules) return fallback
  return (
    <main className="page">
      <header className="page-head">
        <p className="page-kicker">Base &amp; Placement</p>
        <h1 className="page-title">Modules</h1>
      </header>
      {modules.length === 0 && <p>Nothing here yet.</p>}
      <ul className="module-list">
        {modules.map((m) => (
          <li key={m.slug}>
            <Link to={`/module/${m.slug}`}>{m.title}</Link>
          </li>
        ))}
      </ul>
      <Link to="/" className="text-link">
        Back to the face canvas
      </Link>
    </main>
  )
}
