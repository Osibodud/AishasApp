import { useState } from 'react'
import { PlayIcon } from '../../components/icons'

interface VideoFacadeProps {
  title: string
  /** YouTube ID from the database. Until it exists the facade says the video is coming. */
  videoId?: string | null
  shape?: 'portrait' | 'landscape'
  caption?: string
}

/**
 * Thumbnail with a frosted play button. Nothing loads from YouTube until it is tapped; then
 * it swaps in place to the privacy-enhanced player. YouTube's own controls show after that.
 */
export function VideoFacade({ title, videoId, shape = 'portrait', caption }: VideoFacadeProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const className = `video-facade video-${shape}`

  if (isPlaying && videoId) {
    const src =
      `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}` +
      '?autoplay=1&playsinline=1&rel=0&iv_load_policy=3'
    return (
      <div className={className}>
        <iframe
          src={src}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  function play() {
    if (!navigator.onLine) setNotice('Connect to the internet to watch video tutorials')
    else if (!videoId) setNotice('Video coming soon')
    else setIsPlaying(true)
  }

  return (
    <div className={className}>
      <button
        type="button"
        className="video-thumb"
        aria-label={`Play video: ${title}`}
        onClick={play}
      >
        <span className="video-play">
          <PlayIcon />
        </span>
        {caption && <span className="video-caption">{caption}</span>}
      </button>
      {notice && (
        <p className="video-notice" role="status">
          {notice}
        </p>
      )}
    </div>
  )
}
