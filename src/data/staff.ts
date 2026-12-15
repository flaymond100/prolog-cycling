/** Staff shown on Home ("The people behind them") and, later, the Team page. */
export interface StaffMember {
  name: string
  role: string
  /** Square-cropped portrait under public/; none shows a branded placeholder. */
  photo?: string
}

export const STAFF: StaffMember[] = [
  { name: 'Kostiantyn Garbar', role: 'Sports Director', photo: 'staff/kostiantyn-garbar.webp' },
  { name: '[Name]', role: 'Sports Director' },
  { name: 'Simon Schulz', role: 'Director of Strategic Partnerships', photo: 'staff/simon-schulz.webp' },
  { name: 'Karyna', role: 'Social Media Manager', photo: 'staff/karyna.webp' },
  { name: 'Anastasia', role: 'Graphic Designer', photo: 'staff/anastasia.webp' },
  { name: 'Dr. Martin Deile', role: 'Team Doctor', photo: 'staff/martin-deile.webp' },
]
