import { useState } from 'react'
import { useLangT } from '../i18n/useLangT'
import { INSTAGRAM_URL } from '../data/site'
import './InstagramFeed.css'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

/** Our own photos, served from this site. They stand in for the feed and link
 *  to the profile; `focus` is the object-position for the square crop. */
const TILES: { src: string; focus?: string }[] = [
  { src: 'news/kickoff-laughing.webp', focus: '35% 50%' },
  { src: 'news/kickoff-sweatshirts.webp', focus: '35% 50%' },
  { src: 'news/kickoff-two-riders.webp', focus: '50% 15%' },
  { src: 'news/kickoff-riders.webp', focus: '55% 50%' },
  { src: 'news/kickoff-rider-smiling.webp', focus: '50% 15%' },
  { src: 'news/kickoff-trying-on.webp' },
]

// From behold.so — connect @prologcycling there, create a 6-post feed, and
// swap this for the feed ID it gives you.
const BEHOLD_FEED_ID = 'FsioMwXSYgqlkWABzfyU'
const BEHOLD_SCRIPT = 'https://w.behold.so/widget.js'

function loadBehold() {
  if (document.querySelector(`script[src="${BEHOLD_SCRIPT}"]`)) return
  const script = document.createElement('script')
  script.type = 'module'
  script.src = BEHOLD_SCRIPT
  document.head.appendChild(script)
}

/**
 * A still preview of our own photos linking to Instagram. The real latest posts
 * load only when the visitor asks for them: nothing is requested from Behold or Instagram before the click (privacy).
 */
function InstagramFeed() {
  const { t } = useLangT()
  const [loaded, setLoaded] = useState(false)

  if (loaded) return <behold-widget feed-id={BEHOLD_FEED_ID} />

  return (
    <div className="insta">
      {/* One link for screen readers and the keyboard; the other tiles repeat it. */}
      <ul className="insta__tiles">
        {TILES.map((tile, i) => (
          <li key={tile.src} aria-hidden={i > 0 || undefined}>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" tabIndex={i > 0 ? -1 : undefined}>
              <img
                src={asset(tile.src)}
                alt={i === 0 ? t('home.instagramTileLabel') : ''}
                loading="lazy"
                style={tile.focus ? { objectPosition: tile.focus } : undefined}
              />
            </a>
          </li>
        ))}
      </ul>
      <div className="insta__load">
        <button
          type="button"
          className="btn"
          onClick={() => {
            loadBehold()
            setLoaded(true)
          }}
        >
          {t('home.loadInstagram')}
        </button>
        <p>{t('home.loadInstagramNote')}</p>
      </div>
    </div>
  )
}

export default InstagramFeed
