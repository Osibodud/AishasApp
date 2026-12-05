import { Link } from 'react-router'
import { getModules } from '../../features/guide'

export default function Home() {
  const modules = getModules()
  return (
    <main>
      <h1>Beat for Us</h1>
      {modules.length === 0 && <p>Nothing here yet.</p>}
      <ul className="module-list">
        {modules.map((m) => (
          <li key={m.slug}>
            <Link to={`/module/${m.slug}`}>{m.title}</Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
