import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import RootLayout from './layouts/RootLayout'
import Home from './pages/Home'
import Partners from './pages/Partners'
import OurPartners from './pages/OurPartners'
import Join from './pages/Join'
import Legal from './pages/Legal'
import Team from './pages/Team'
import Rider from './pages/Rider'
import Races from './pages/Races'
import News from './pages/News'
import NewsArticle from './pages/NewsArticle'
import Contacts from './pages/Contacts'
import NotFound from './pages/NotFound'
import type { SupportedLanguage } from './i18n/config'
import { localizedPath, stripLangPrefix } from './i18n/routing'

/** Bare "/" (and legacy unprefixed page links) always default to English. */
function LanguageRedirect({ path }: { path: string }) {
  return <Navigate to={localizedPath('en', path)} replace />
}

/** English is the only language the site exposes now — any /de link
 *  (old bookmarks, indexed search results) redirects to its /en equivalent
 *  rather than serving German. */
function GermanRedirect() {
  const { pathname } = useLocation()
  return <Navigate to={localizedPath('en', stripLangPrefix(pathname))} replace />
}

function languageRoutes(lang: SupportedLanguage) {
  return (
    <Route path={`/${lang}`} element={<RootLayout lang={lang} />}>
      <Route index element={<Home />} />
      <Route path="team" element={<Team />} />
      <Route path="team/:slug" element={<Rider />} />
      <Route path="races" element={<Races />} />
      <Route path="partners" element={<OurPartners />} />
      <Route path="partners/join" element={<Partners />} />
      <Route path="news" element={<News />} />
      <Route path="news/:slug" element={<NewsArticle />} />
      <Route path="contacts" element={<Contacts />} />
      <Route path="join" element={<Join />} />
      <Route path="imprint" element={<Legal doc="imprint" />} />
      <Route path="privacy" element={<Legal doc="privacy" />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LanguageRedirect path="/" />} />
      <Route path="/team" element={<LanguageRedirect path="/team" />} />
      <Route path="/races" element={<LanguageRedirect path="/races" />} />
      <Route path="/partners" element={<LanguageRedirect path="/partners" />} />
      <Route path="/partners/join" element={<LanguageRedirect path="/partners/join" />} />
      <Route path="/contacts" element={<LanguageRedirect path="/contacts" />} />
      <Route path="/join" element={<LanguageRedirect path="/join" />} />
      <Route path="/imprint" element={<LanguageRedirect path="/imprint" />} />
      <Route path="/privacy" element={<LanguageRedirect path="/privacy" />} />
      <Route path="/news" element={<LanguageRedirect path="/news" />} />

      {languageRoutes('en')}
      <Route path="/de" element={<GermanRedirect />} />
      <Route path="/de/*" element={<GermanRedirect />} />

      <Route element={<RootLayout lang="en" />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
