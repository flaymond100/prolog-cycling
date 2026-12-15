import { marked } from 'marked'
import { useLangT } from '../i18n/useLangT'
import Seo from '../components/Seo'
import imprint from '../content/legal/imprint.md?raw'
import privacy from '../content/legal/privacy.md?raw'
import './Legal.css'

// Edit the wording in src/content/legal/*.md. Single line breaks are kept,
// so address blocks can be written one line per line.
const DOCS = {
  imprint: marked.parse(imprint, { async: false, breaks: true }),
  privacy: marked.parse(privacy, { async: false, breaks: true }),
}

/** /imprint and /privacy: plain text pages rendered from Markdown. */
function Legal({ doc }: { doc: keyof typeof DOCS }) {
  const { t, lang } = useLangT()
  return (
    <div className="page-legal">
      <Seo title={t(`seo.${doc}.title`)} description={t(`seo.${doc}.description`)} lang={lang} />
      <article className="legal-body" dangerouslySetInnerHTML={{ __html: DOCS[doc] }} />
    </div>
  )
}

export default Legal
