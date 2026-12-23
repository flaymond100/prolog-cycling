import { useState } from 'react'
import { useLangT } from '../i18n/useLangT'
import './InstagramFeed.css'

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
 * The latest Instagram posts, loaded only when the visitor asks for them:
 * nothing is requested from Behold or Instagram before the click (privacy).
 */
function InstagramFeed() {
  const { t } = useLangT()
  const [loaded, setLoaded] = useState(false)

  if (loaded) return <behold-widget feed-id={BEHOLD_FEED_ID} />

  return (
    <div className="insta-gate">
      <button
        type="button"
        className="btn btn--gold"
        onClick={() => {
          loadBehold()
          setLoaded(true)
        }}
      >
        {t('home.loadInstagram')}
      </button>
      <p>{t('home.loadInstagramNote')}</p>
    </div>
  )
}

export default InstagramFeed
