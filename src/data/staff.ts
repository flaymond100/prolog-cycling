/** Staff on Home ("The people behind them") and the Team page, grouped by role there. */
export type StaffGroup = 'directors' | 'partnerships' | 'social' | 'medical'

export interface StaffMember {
  name: string
  role: string
  group: StaffGroup
  /** One or two lines for the Team page. */
  bio: string
  /** Square-cropped portrait under public/; none shows a branded placeholder. */
  photo?: string
  /** CSS object-position for the square crop (default "50% 10%"). */
  focus?: string
}

/** Team page order of the groups. */
export const STAFF_GROUPS: StaffGroup[] = ['directors', 'partnerships', 'social', 'medical']

export const STAFF: StaffMember[] = [
  {
    name: 'Kostiantyn Garbar',
    role: 'Sports Director',
    group: 'directors',
    bio: 'Co-founder and sport scientist, INSCYD certified, TrainingPeaks Coach Level 2. Also writes the software we use in the team.',
    photo: 'staff/kostiantyn-garbar.webp',
  },
  {
    name: 'Simon Schulz',
    role: 'Director of Strategic Partnerships',
    group: 'partnerships',
    bio: 'Co-founder and an experienced entrepreneur in various businesses, including real estate. If you want to support the team, talk to Simon first.',
    photo: 'staff/simon-schulz.webp',
  },
  {
    name: 'Karyna',
    role: 'Social Media Manager',
    group: 'social',
    bio: 'Plans and publishes everything you see on our channels.',
    photo: 'staff/karyna.webp',
    focus: '50% 30%',
  },
  {
    name: 'Anastasia',
    role: 'Graphic Designer',
    group: 'social',
    bio: 'Designs our posts and graphics, and how the team looks.',
    photo: 'staff/anastasia.webp',
  },
  {
    name: 'Dr. Martin Deile',
    role: 'Team Doctor',
    group: 'medical',
    bio: 'GP and sports medicine specialist with a practice in Dresden.',
    photo: 'staff/martin-deile.webp',
  },
]
