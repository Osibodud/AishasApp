import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link, useParams } from 'react-router'
import { ChevronLeftIcon, PlayIcon } from '../../components/icons'
import { forgetScroll, saveScroll, savedScroll } from '../../lib/new-tab-memory'

/** One module page: guide text, infographic and video, with a scroll progress bar that stays on screen. */
export default function NewModule() {
  const { id } = useParams()
  const key = id ?? '1'
  const fill = useRef<HTMLSpanElement>(null)
  const page = useRef<HTMLElement>(null)

  // Come back to exactly where you were; the list stays "behind" the module (replace, no swipe-back).
  useLayoutEffect(() => {
    const scroller = page.current?.closest('.app-content')
    if (scroller) scroller.scrollTop = savedScroll(key)
  }, [key])

  useEffect(() => {
    const scroller = page.current?.closest('.app-content')
    if (!scroller) return
    const update = () => {
      const max = scroller.scrollHeight - scroller.clientHeight
      const p = max > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / max)) : 0
      fill.current?.style.setProperty('transform', `scaleX(${p})`)
    }
    const onScroll = () => {
      update()
      saveScroll(key, scroller.scrollTop)
    }
    update()
    scroller.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      scroller.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', update)
    }
  }, [key])

  return (
    <main className="page module-page" aria-label={`Module ${id}`} ref={page}>
      <div className="module-aurora" aria-hidden="true" />
      <div className="module-progress" role="presentation">
        <span ref={fill} />
      </div>
      <Link to="/new" replace className="module-back" onClick={() => forgetScroll(key)}>
        <ChevronLeftIcon /> Modules
      </Link>
      <p className="module-kicker">Module {id}</p>
      <h1 className="module-h1">Module title</h1>
      <p className="module-lede">Subtitle goes here</p>
      <p>
        Intro paragraph from the guide goes here. Lorem ipsum dolor sit amet, consectetur adipiscing
        elit, sed do eiusmod tempor incididunt ut labore.
      </p>
      <h2 className="module-h2">Section heading</h2>
      <p>
        Body text pasted from the PDF. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut
        enim ad minim veniam, quis nostrud exercitation.
      </p>
      <figure className="module-card module-figure">
        <div className="module-art">Infographic</div>
        <figcaption>Infographic caption goes here.</figcaption>
      </figure>
      <figure className="module-card module-figure">
        <div className="module-video">
          <span>
            <PlayIcon />
          </span>
        </div>
        <figcaption>Video caption goes here.</figcaption>
      </figure>
      <aside className="module-tip">
        <strong>Tip.</strong> Callout for a key takeaway from the guide.
      </aside>
      <h2 className="module-h2">Another section</h2>
      <p>
        More guide text continues here with headings, lists and images. Lorem ipsum dolor sit amet,
        consectetur adipiscing elit.
      </p>
      <Link
        to={`/new/${Number(id) + 1}`}
        replace
        className="module-next"
        onClick={() => forgetScroll(key)}
      >
        Next: Module {Number(id) + 1} ›
      </Link>
    </main>
  )
}
