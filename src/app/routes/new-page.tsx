import { Link } from 'react-router'

const MODULES = [
  { title: 'Module 1', subtitle: 'Subtitle goes here' },
  { title: 'Module 2', subtitle: 'Subtitle goes here' },
  { title: 'Module 3', subtitle: 'Subtitle goes here' },
  { title: 'Module 4', subtitle: 'Subtitle goes here' },
]

/** A list of module cards, ready to be filled in. */
export default function NewPage() {
  return (
    <main className="page modules-page" aria-label="Modules">
      <ul className="module-list">
        {MODULES.map((m, i) => (
          <li key={m.title}>
            <Link to={`/new/${i + 1}`} replace className="module-card">
              <span className="module-num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="module-text">
                <span className="module-title">{m.title}</span>
                <span className="module-sub">{m.subtitle}</span>
              </span>
              <span className="module-check" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
