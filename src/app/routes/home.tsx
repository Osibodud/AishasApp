import { Link } from 'react-router'
import { useModules } from '../../features/guide'
import { APP_NAME } from '../../lib/brand'
import { useSessionStore } from '../../store/session-store'

export default function Home() {
  const { modules, fallback } = useModules()
  if (!modules) return fallback
  return (
    <main>
      <h1>{APP_NAME}</h1>
      {modules.length === 0 && <p>Nothing here yet.</p>}
      <ul className="module-list">
        {modules.map((m) => (
          <li key={m.slug}>
            <Link to={`/module/${m.slug}`}>{m.title}</Link>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => void useSessionStore.getState().signOut()}>
        Sign out
      </button>
    </main>
  )
}
