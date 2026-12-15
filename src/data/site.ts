/** Links used across the shell and pages. */
export const JOIN_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSd_qNpqO2Tuz-VpnB4NPq-oOti9teQuLl2HicjRsHMk8XBEJg/viewform?fbzx=-4112900210892274421&pli=1'
export const INSTAGRAM_URL = 'https://www.instagram.com/prologcycling/'
export const CONTACT_EMAIL = 'info@prolog-cycling.com'

/**
 * Pages from the 2027 redesign that are still being built. Links to a page
 * stay hidden everywhere (header, menu, footer, Home) until its flag is true,
 * so nothing points at a 404. Flip the flag in the same change that adds the
 * route in App.tsx.
 */
export const PAGE_READY = {
  team: false,
  races: false,
  riderProfiles: false,
  imprint: false,
  privacy: false,
} as const
