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
    bio: 'Co-founder. Sport scientist, INSCYD certified, TrainingPeaks Coach Level 2. Also writes the software the team runs on.',
    photo: 'staff/kostiantyn-garbar.webp',
  },
  {
    name: '[Name]',
    role: 'Sports Director',
    group: 'directors',
    bio: '[One line. Races they have directed, or raced.]',
  },
  {
    name: 'Simon Schulz',
    role: 'Director of Strategic Partnerships',
    group: 'partnerships',
    bio: 'Co-founder. [One line on his background.] Your first call if you want to back the team.',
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
    bio: 'Designs our posts, graphics and the look of the team.',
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
