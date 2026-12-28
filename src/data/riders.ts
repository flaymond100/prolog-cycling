import { riderCutout, riderPhoto, type Photo } from './photos'

/**
 * The 2027 squad. Shown in surname order (there are no jersey numbers).
 *
 * Keep this to who a rider is, never how strong she is: no power, W/kg or
 * other performance numbers on the public site. Only the birth year is
 * stored, not the full date of birth: this repo is public.
 *
 * Photos: who is who comes from the team's own list, never from the pictures.
 * Riders without `photo` show a branded placeholder. Set `hotspot` (her spot in
 * the kick-off group photo) only once the team has confirmed it.
 */
export interface Rider {
  /** URL part: /team/<slug>. Lower case, German umlauts spelled out (ö → oe). */
  slug: string
  first: string
  surname: string
  born: number
  /** Where she is from. */
  city: string
  /** Only when it's somewhere else than `city`. */
  livesIn?: string
  offTheBike: string
  /** Year, or her own words. Worked out from "how long have you been cycling" (November 2026). */
  ridingSince: string
  /** One line about 2027 in her own words, shown big on her profile. */
  quote: string
  /** Her answers from the team's questionnaire, lightly edited. Empty ones are left out. */
  story: { team: string; season?: string; funFact: string; more?: string }
  /** Her portrait: rider cards and the top of her profile. */
  photo?: Photo
  /** Her portrait cut out of its background, for the cover of her profile. */
  cutout?: Photo
  /** A second picture, beside the story on her profile. */
  storyPhoto?: Photo
  /**
   * Where she stands in the kick-off group photo (public/home/kickoff-group.webp),
   * as percentages of the photo: `area` is the hover target, `label` the centre
   * of the name tag.
   */
  hotspot?: { area: { left: number; top: number }; label: { left: number; top: number }; front?: boolean }
}

/**
 * When the riders without a picture get theirs, e.g. '15 Jan': shown as "Photo
 * coming 15 Jan". Empty until the team has a date ("Photo coming soon").
 */
export const PHOTO_DAY = ''

/** Both of her pictures, saved as <slug> and <slug>-2 under public/riders/. */
const photos = (slug: string) => ({
  photo: riderPhoto(slug),
  storyPhoto: riderPhoto(`${slug}-2`),
  cutout: riderCutout(slug),
})

/** The cover is cut from her second picture, so the first one goes beside the story. */
const photosCoverFromSecond = (slug: string) => ({ ...photos(slug), storyPhoto: riderPhoto(slug) })

const SQUAD: Rider[] = [
  {
    slug: 'hanna-alpmann',
    first: 'Hanna',
    surname: 'Alpmann',
    born: 2000,
    city: 'Schwerin',
    livesIn: 'Innsbruck',
    offTheBike: 'Environmental engineering',
    ridingSince: '2021',
    quote: 'To stand at the starting line as a united team, to be able to actively influence the race, and to have a great time.',
    story: {
      team: 'I’m looking forward to a great time, growing together as a team with the other girls, and having fun.',
      funFact: 'I used to prefer headwinds and drizzle to long climbs and mountains.',
      more: 'During the off-season, I like to go bikepacking, hiking, or ride in an ultra race.',
    },
  },
  {
    slug: 'greta-roehrs',
    first: 'Greta',
    surname: 'Röhrs',
    born: 2001,
    city: 'Cologne',
    offTheBike: 'Master’s student in Sports Science',
    ridingSince: '2021',
    quote: 'I’m hoping for a year where I can learn a lot as a rider and grow with the team.',
    story: {
      team: 'I’m really excited to be part of a team with women supporting each other, learning from each other and having a good time together.',
      season: 'With my background in exercise science and physiology, I’m also looking forward to combining science and practice, and I think Prolog is the perfect environment for this.',
      funFact: 'I would ride the same route three times a week just to see donkeys. They are my favourite animals.',
      more: 'I also fit the cyclist stereotype: if I don’t get my coffee in the morning, it’s going to be a tough day.',
    },
    ...photosCoverFromSecond('greta-roehrs'),
  },
  {
    slug: 'hanna-baehr',
    first: 'Hanna',
    surname: 'Bähr',
    born: 2000,
    city: 'Stuttgart',
    offTheBike: 'M&A Consultant',
    ridingSince: '2020',
    quote: 'To keep improving as a rider, have fun and support each other.',
    story: {
      team: 'Being surrounded by people who share the same passion, support each other and push each other to become better.',
      funFact: 'I was part of a mountain bike team when I was 10. I quit because I did not like it at all and was convinced I would never get on a bike again. Guess I was wrong!',
    },
    ...photos('hanna-baehr'),
  },
  {
    slug: 'anni-koegel',
    first: 'Anni',
    surname: 'Kögel',
    born: 2000,
    city: 'Near Naumburg (Saale)',
    offTheBike: 'Agricultural Sales Consultant',
    ridingSince: '2025',
    quote: 'I’m ready to push my limits and see what we can achieve together!',
    story: {
      team: 'I’m excited to be part of something from the very beginning and help build it together. It’s about growing as a team, sharing experiences and having fun along the way.',
      season: 'I want to get stronger, gain more racing experience and hopefully bring home some good results.',
      funFact: 'At 1.84 m, I’m definitely not the easiest rider to hide in the peloton. Being aerodynamic is still a work in progress.',
      more: 'I’m in agricultural sales, so making things grow is literally my job. Let’s see if I can do the same for my FTP and this team!',
    },
    ...photos('anni-koegel'),
  },
  {
    slug: 'jasmin-brosius',
    first: 'Jasmin',
    surname: 'Brosius',
    born: 1998,
    city: 'Osnabrück',
    offTheBike: 'Human Resources Administrator',
    ridingSince: '2024',
    quote: 'I hope we can grow together and become strong competitors for the other teams.',
    story: {
      team: 'Being part of the team motivates me to work harder and keep getting better. I’m really looking forward to taking part in races together as a team!',
      season: 'To learn a lot through structured training and gain experience racing as part of a team.',
      funFact: 'I’ve been a lifeguard for many years and teach kids to swim from the age of five. Casual cycling, on the other hand, was something I never really liked, until I tried road cycling. After that, I was hooked.',
    },
    ...photosCoverFromSecond('jasmin-brosius'),
  },
  {
    slug: 'fiona-klinner',
    first: 'Fiona',
    surname: 'Klinner',
    born: 2004,
    city: 'Munich',
    offTheBike: 'Engineer',
    ridingSince: 'I can remember',
    quote: 'Growing as a team, pushing my limits and seeing what we can achieve together.',
    story: {
      team: 'First experience in a cycling team, being part of something new and learning together.',
      funFact: 'Surprisingly broad shoulders for a cyclist, a leftover from my climbing and bouldering days.',
    },
    ...photos('fiona-klinner'),
  },
  {
    slug: 'marie-sophie-knopf',
    first: 'Marie Sophie',
    surname: 'Knopf',
    born: 1998,
    city: 'Berlin',
    offTheBike: 'Optician',
    ridingSince: '2022',
    quote: 'I’m looking forward to building and growing together as a team in 2027.',
    story: {
      team: 'I’m very grateful to get the chance to show the hard work I have put in over the last few years.',
      funFact: 'When I was a kid, I wasn’t very interested in sports and was very unfit.',
    },
  },
  {
    slug: 'estelle-beuve',
    first: 'Estelle',
    surname: 'Beuve',
    born: 1997,
    city: 'Brittany, France',
    livesIn: 'Mannheim',
    offTheBike: 'Finance',
    ridingSince: '2014',
    quote: 'I am excited to see how we can race together and find our own strategy in racing.',
    story: {
      team: 'It means sharing the same passion for cycling, and sharing every goal in the 2027 season through a structured calendar that can make our biggest dreams happen.',
      season: 'I am expecting a lot of fun from riding with other competitive women. It’s my first time being part of a women’s team. I also believe that being more data-driven can really improve individual and collective performances.',
      funFact: 'I grew up in the hometown of Bernard Hinault, the French cycling legend of the Tour de France.',
      more: 'I finished a couple of ultra cycling races. The Transpyrenees was my favourite, especially the Basque Country side, where the misty air makes every steep climb unique.',
    },
    ...photos('estelle-beuve'),
  },
  {
    slug: 'nora-boehning',
    first: 'Nora',
    surname: 'Böhning',
    born: 1990,
    city: 'Potsdam',
    offTheBike: 'Teacher',
    ridingSince: '2014',
    quote: 'Enjoy the time with the team and go full gas!',
    story: {
      team: 'Being part of an inspiring project built from scratch and putting my power to work for something bigger.',
      funFact: 'I am the most communicative person in a race.',
    },
    ...photos('nora-boehning'),
  },
  {
    slug: 'kim-mattitza',
    first: 'Kim',
    surname: 'Mattitza',
    born: 2006,
    city: 'Leipzig',
    offTheBike: 'Economics',
    ridingSince: '2025',
    quote: 'Being able to gain experience and achieve success.',
    story: {
      team: 'Being able to share a passion with others and grow together, and obviously much more than that.',
      funFact: 'I completed my first middle-distance triathlon before I rode my first cycling race.',
      more: 'I spent most of my childhood and youth doing artistic cycling.',
    },
    ...photos('kim-mattitza'),
  },
  {
    slug: 'hannah-luisa-liepert',
    first: 'Hannah Luisa',
    surname: 'Liepert',
    born: 2003,
    city: 'Leipzig',
    offTheBike: 'Architecture graduate',
    ridingSince: '2024',
    quote: 'Most importantly, to enjoy the journey, have fun, and create great memories!',
    story: {
      team: 'Being brave enough to put myself out there and face new challenges, to be part of something from the very beginning and to grow together along the way.',
      season: 'To grow both as an individual and as a team. To keep improving, get stronger and faster, and push my limits.',
      funFact: 'I used to do ballet and danced for around 15 years. I’m also really good at solving sudokus.',
    },
    ...photosCoverFromSecond('hannah-luisa-liepert'),
  },
]

export const RIDERS: Rider[] = [...SQUAD].sort(
  (a, b) => a.surname.localeCompare(b.surname, 'de') || a.first.localeCompare(b.first, 'de'),
)

export const riderName = (rider: Rider) => `${rider.first} ${rider.surname}`

export function findRider(slug: string | undefined): Rider | undefined {
  return RIDERS.find((rider) => rider.slug === slug)
}
