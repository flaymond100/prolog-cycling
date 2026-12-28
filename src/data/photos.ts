/**
 * Photos kept at full quality in several widths. Spread `photoProps()` on an
 * <img> and say how wide it is shown with `sizes`: the browser then never gets
 * fewer pixels than it needs, and phones don't download the largest file.
 */
export interface Photo {
  /** Path under public/ of the middle-sized version, also the fallback. */
  src: string
  width: number
  height: number
  /** Widths of the other versions: "<name>-<width>.webp". */
  otherWidths: number[]
}

/*
 * The two kick-off group photos, cropped from the photographer's retouched
 * files (DSC08720: the riders, DSC08729: riders and staff). The largest file of
 * each keeps every pixel of the retouched file inside the crop.
 */
export const KICKOFF_PHOTO: Photo = {
  src: 'home/kickoff-group.webp',
  width: 2080,
  height: 1202,
  otherWidths: [1280, 3200, 4537],
}

/**
 * The same photo for the top of Home, zoomed out: plain wall was added left and
 * right (the original has none to spare), the riders are untouched.
 */
export const HOME_PHOTO: Photo = {
  src: 'home/kickoff-wide.webp',
  width: 2080,
  height: 870,
  otherWidths: [1280, 2800, 3600, 5120],
}

export const TEAM_PHOTO: Photo = {
  src: 'home/team-group.webp',
  width: 2080,
  height: 866,
  otherWidths: [1280, 3200, 4230],
}

/** Riders and staff arm in arm: the photo at the top of the Team page. */
export const TEAM_HERO_PHOTO: Photo = {
  src: 'home/team-hero.webp',
  width: 2080,
  height: 1271,
  otherWidths: [1280, 3200, 4537],
}

/**
 * A rider's portraits: 4:5 crops of the photographer's retouched files, saved
 * as public/riders/<name>.webp (1280px), <name>-640.webp and <name>-1920.webp.
 */
export const riderPhoto = (name: string): Photo => ({
  src: `riders/${name}.webp`,
  width: 1280,
  height: 1600,
  otherWidths: [640, 1920],
})

/**
 * Her portrait without its background and with the gold outline drawn around
 * her, framed like the 4:5 original, saved as public/riders/<name>-cutout.webp (960px) and -cutout-640.webp.
 */
export const riderCutout = (name: string): Photo => ({
  src: `riders/${name}-cutout.webp`,
  width: 960,
  height: 1200,
  otherWidths: [640],
})

export function photoProps(photo: Photo) {
  const src = `${import.meta.env.BASE_URL}${photo.src}`
  const versions = photo.otherWidths.map((w) => `${src.replace('.webp', `-${w}.webp`)} ${w}w`)
  return {
    src,
    srcSet: [`${src} ${photo.width}w`, ...versions].join(', '),
    width: photo.width,
    height: photo.height,
  }
}
