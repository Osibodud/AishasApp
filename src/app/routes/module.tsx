import { Link, useParams } from 'react-router'
import { BlockRenderer, useModules } from '../../features/guide'
import NotFound from './not-found'

export default function ModulePage() {
  const { slug } = useParams()
  const { modules, fallback } = useModules()
  if (!modules) return fallback
  const index = modules.findIndex((m) => m.slug === slug)
  const current = modules[index]
  if (!current) return <NotFound />
  const prev = modules[index - 1]
  const next = modules[index + 1]

  return (
    <main>
      <Link to="/">All modules</Link>
      <h1 className="guide-text">{current.title}</h1>
      {current.blocks.length === 0 && <p className="muted">Nothing here yet.</p>}
      <BlockRenderer blocks={current.blocks} />
      <nav className="row" aria-label="Module navigation">
        {prev && <Link to={`/module/${prev.slug}`}>Previous: {prev.title}</Link>}
        {next && <Link to={`/module/${next.slug}`}>Next: {next.title}</Link>}
      </nav>
    </main>
  )
}
