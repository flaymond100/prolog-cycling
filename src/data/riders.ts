/**
 * The 2027 squad, in jersey order. Names stay as "[Name]" placeholders until
 * the riders are announced; swap them in here and every page picks them up.
 *
 * Keep this to who a rider is, never how strong she is: no power, W/kg or
 * other performance numbers on the public site.
 */
export interface Rider {
  /** Two-digit jersey number, e.g. "01". Start order on the Team page. */
  number: string
  first: string
  surname: string
  hometown: string
  /** e.g. "climber", "sprinter". */
  speciality: string
  /** Cut-out portrait under public/ (used on phones); none yet for some riders. */
  photo?: string
  /**
   * Where she stands in the kick-off group photo (public/home/kickoff-group.webp),
   * as percentages of the photo. `area` is the hover target, `label` the centre
   * of the number tag. Riders not in the photo have none.
   */
  hotspot?: { area: { left: number; top: number }; label: { left: number; top: number }; front?: boolean }
}

export const RIDERS: Rider[] = [
  { number: '01', first: '[First]', surname: '[Surname]', hometown: '[Hometown]', speciality: '[speciality]', photo: 'riders/01.webp', hotspot: { area: { left: 11.61, top: 19.26 }, label: { left: 18.2, top: 46.1 } } },
  { number: '02', first: '[First]', surname: '[Surname]', hometown: '[Hometown]', speciality: '[speciality]', photo: 'riders/02.webp', hotspot: { area: { left: 22.62, top: 22.06 }, label: { left: 29.46, top: 53.24 }, front: true } },
  { number: '03', first: '[First]', surname: '[Surname]', hometown: '[Hometown]', speciality: '[speciality]', photo: 'riders/03.webp', hotspot: { area: { left: 32.23, top: 6.03 }, label: { left: 39.03, top: 37.21 } } },
  { number: '04', first: '[First]', surname: '[Surname]', hometown: '[Hometown]', speciality: '[speciality]', photo: 'riders/04.webp', hotspot: { area: { left: 38.27, top: 37.5 }, label: { left: 44.01, top: 66.76 }, front: true } },
  { number: '05', first: '[First]', surname: '[Surname]', hometown: '[Hometown]', speciality: '[speciality]', photo: 'riders/05.webp', hotspot: { area: { left: 44.64, top: 18.24 }, label: { left: 51.02, top: 46.47 } } },
  { number: '06', first: '[First]', surname: '[Surname]', hometown: '[Hometown]', speciality: '[speciality]', photo: 'riders/06.webp', hotspot: { area: { left: 51.96, top: 3.31 }, label: { left: 57.91, top: 30.66 } } },
  { number: '07', first: '[First]', surname: '[Surname]', hometown: '[Hometown]', speciality: '[speciality]', photo: 'riders/07.webp', hotspot: { area: { left: 57.74, top: 27.06 }, label: { left: 62.84, top: 57.06 }, front: true } },
  { number: '08', first: '[First]', surname: '[Surname]', hometown: '[Hometown]', speciality: '[speciality]', photo: 'riders/08.webp', hotspot: { area: { left: 66.33, top: 13.82 }, label: { left: 73.34, top: 41.91 } } },
  { number: '09', first: '[First]', surname: '[Surname]', hometown: '[Hometown]', speciality: '[speciality]', photo: 'riders/09.webp', hotspot: { area: { left: 77.17, top: 18.24 }, label: { left: 82.91, top: 47.06 }, front: true } },
  { number: '10', first: '[First]', surname: '[Surname]', hometown: '[Hometown]', speciality: '[speciality]' },
  { number: '11', first: '[First]', surname: '[Surname]', hometown: '[Hometown]', speciality: '[speciality]' },
  { number: '12', first: '[First]', surname: '[Surname]', hometown: '[Hometown]', speciality: '[speciality]' },
]

export const riderName = (rider: Rider) => `${rider.first} ${rider.surname}`
