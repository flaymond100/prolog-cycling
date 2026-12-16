import { useEffect, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { seasonPosition, type Race } from '../data/races'
import './RaceOrbit3D.css'

/**
 * The race calendar as a WebGL scene (Three.js), loaded only on the Races
 * page on wide screens (see Races.tsx). It fills the whole hero: the page's
 * title and featured race float over it as the nearest layer.
 *
 * The 2027 season is a gold road drawn like a stage's elevation profile: it
 * comes in from the left edge, climbs over uneven hills to a summit far back
 * in high summer, and comes down again out of the right edge, with a faint
 * gold curtain hanging under it to the floor. Each race stands on it as an
 * extruded Prolog "P" (from public/Prolog_Logo_Print_Black.svg). The sky is
 * drawn here too, with its glow at the scene's horizon, and the fog takes the
 * same colour, so the floor melts into it.
 * The selected race is gold and slowly turns; the camera follows the pointer
 * a little. Clicking a race selects it and flies the camera in close to its
 * P (the page then shows the race's details beside it); clicking empty space
 * flies back out to the whole season. All motion stops for
 * prefers-reduced-motion (the camera jumps instead of flying).
 *
 * The canvas is decorative for assistive tech: the race list and the
 * previous/next buttons on the page offer the same choices.
 */

export interface OrbitHover {
  index: number
  /** Top of the marker, in px from the scene's top-left corner. */
  x: number
  y: number
}

interface Props {
  races: Race[]
  selected: number
  /** Close up on the selected race instead of showing the whole season. */
  focused: boolean
  /** The empty band at the bottom of the hero the road is framed into. */
  bandRef: RefObject<HTMLElement | null>
  /** A race was clicked. */
  onSelect: (index: number) => void
  /** Empty space was clicked. */
  onBackground: () => void
  onHover: (hover: OrbitHover | null) => void
}

/* Close-up on a race. */
const FOCUS_DISTANCE = 7.5 // camera distance from the P, per unit of marker scale
const FOCUS_X = 0.36 // the P sits this far left of centre (in -1…1 screen units), clear of the details panel
const FLIGHT = 1.4 // seconds the camera takes to fly in or out
const HORIZONTAL_FOV = 72
const TAN_HALF_FOV = Math.tan(THREE.MathUtils.degToRad(HORIZONTAL_FOV / 2))
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/* Road shape, in scene units. */
const SPREAD = 13 // half-width of the loop: its ends run off the sides of the frame
const REACH = 20 // how far back the summit is, from the ends
const NEAR_Z = -3 // depth of the loop's ends
const PEAK = 4.4 // height of the summit
const RUN_OUT = 0.24 // radians the road carries on past each end of the season, off-screen

/** Angle round the loop for road position u (0…1): the season sits in the middle stretch. */
const angleAt = (u: number) => Math.PI + RUN_OUT - u * (Math.PI + 2 * RUN_OUT)
/** Road position u for a point in the season (0 = 1 April, 1 = 1 October). */
const roadAt = (season: number) => (Math.PI * season + RUN_OUT) / (Math.PI + 2 * RUN_OUT)

class SeasonRoad extends THREE.Curve<THREE.Vector3> {
  constructor() {
    super()
  }

  getPoint(u: number, target = new THREE.Vector3()) {
    const phi = angleAt(u)
    const back = Math.sin(phi) // 1 at the summit, below 0 where the road runs out
    const up = Math.max(back, 0)
    // A climb to the summit with uneven hills on the way, like a stage profile.
    const height =
      0.15 +
      PEAK * up * up +
      0.65 * Math.sin(u * Math.PI * 9) * up +
      0.32 * Math.sin(u * Math.PI * 17 + 0.8) * (0.4 + 0.6 * up)
    return target.set(SPREAD * Math.cos(phi), Math.max(0.06, height), NEAR_Z - REACH * back)
  }
}

const cssColor = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback

/** Whether this browser can draw WebGL at all. */
function canUseWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

function RaceOrbit3D({ races, selected, focused, bandRef, onSelect, onBackground, onHover }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [supported] = useState(canUseWebGL)
  // Callbacks and selection reach the render loop through refs, so the scene
  // is built once and never torn down on re-render.
  const selectedRef = useRef(selected)
  const focusedRef = useRef(focused)
  const onSelectRef = useRef(onSelect)
  const onBackgroundRef = useRef(onBackground)
  const onHoverRef = useRef(onHover)
  const applySelectionRef = useRef<(fly: boolean) => void>(() => {})

  useEffect(() => {
    onSelectRef.current = onSelect
    onBackgroundRef.current = onBackground
    onHoverRef.current = onHover
  }, [onSelect, onBackground, onHover])

  useEffect(() => {
    // Fly when zooming in or out, or from one race to another while close up.
    const fly = focusedRef.current !== focused || (focused && selectedRef.current !== selected)
    selectedRef.current = selected
    focusedRef.current = focused
    applySelectionRef.current(fly)
  }, [selected, focused])

  useEffect(() => {
    const hostEl = hostRef.current
    if (!hostEl) return
    const host: HTMLDivElement = hostEl

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true })
    } catch {
      return // No WebGL after all: the scene stays empty; the race list still works.
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const gold = new THREE.Color(cssColor('--color-gold', '#E2BB7A'))
    const goldDeep = new THREE.Color(cssColor('--color-gold-400', '#D3A45C'))
    const silver = new THREE.Color(cssColor('--color-on-dark-muted', '#D9D2C7'))
    const espresso = new THREE.Color(cssColor('--color-espresso', '#241A12'))
    const raised = new THREE.Color(cssColor('--color-espresso-raised', '#33261B'))
    const deepBlue = new THREE.Color(cssColor('--color-deep-blue', '#00284D'))
    // Darker near the viewer, a warm glow at the horizon: the fog fades
    // everything into that glow, so the floor melts into the sky.
    const floorColor = espresso.clone().lerp(raised, 0.35)
    const horizon = raised.clone().lerp(gold, 0.1).lerp(deepBlue, 0.04)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.domElement.className = 'race-orbit-3d__canvas'
    host.appendChild(renderer.domElement)

    const labels = new CSS2DRenderer()
    labels.domElement.className = 'race-orbit-3d__labels'
    host.appendChild(labels.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog(horizon, 20, 58)

    // ---- Sky: a vertical gradient, redrawn on resize so its glow sits on the horizon.
    const skyCanvas = document.createElement('canvas')
    skyCanvas.width = 4
    skyCanvas.height = 512
    const sky = new THREE.CanvasTexture(skyCanvas)
    sky.colorSpace = THREE.SRGBColorSpace
    scene.background = sky
    const css = (c: THREE.Color) => `#${c.getHexString(THREE.SRGBColorSpace)}`
    function paintSky(horizonAt: number) {
      const ctx = skyCanvas.getContext('2d')!
      const h = THREE.MathUtils.clamp(horizonAt, 0.05, 0.98)
      const g = ctx.createLinearGradient(0, 0, 0, skyCanvas.height)
      g.addColorStop(0, css(espresso.clone().lerp(new THREE.Color(0x000000), 0.3)))
      g.addColorStop(h * 0.55, css(espresso))
      g.addColorStop(h, css(horizon.clone().lerp(gold, 0.04)))
      g.addColorStop(Math.min(1, h + 0.04), css(horizon))
      g.addColorStop(1, css(floorColor))
      ctx.fillStyle = g
      ctx.fillRect(0, 0, skyCanvas.width, skyCanvas.height)
      sky.needsUpdate = true
    }

    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTexture

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200)
    const cameraBase = new THREE.Vector3(0, 7.5, 15)
    const lookBase = new THREE.Vector3(0, 2.4, -9)
    const look = lookBase.clone()
    camera.position.copy(cameraBase)

    // ---- Light
    scene.add(new THREE.HemisphereLight(silver, floorColor, 0.35))
    const sun = new THREE.DirectionalLight(0xfff1dd, 1.3)
    sun.position.set(-7, 12, 9)
    sun.target.position.set(0, 0, -8)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 22, bottom: -22, near: 1, far: 60 })
    sun.shadow.bias = -0.0004
    scene.add(sun, sun.target)
    const summitGlow = new THREE.PointLight(gold, 40, 30, 1.6)
    summitGlow.position.set(0, 4, -19)
    scene.add(summitGlow)

    // ---- Floor: fog melts it into the sky at the horizon.
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 260),
      new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.95, metalness: 0 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.set(0, 0, -20)
    floor.receiveShadow = true
    scene.add(floor)

    // ---- The road: a gold tube with a soft halo, and a curtain hanging under it.
    const road = new SeasonRoad()
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(road, 700, 0.09, 16),
      new THREE.MeshStandardMaterial({
        color: gold,
        emissive: gold,
        emissiveIntensity: 0.85,
        metalness: 0.4,
        roughness: 0.3,
      }),
    )
    tube.castShadow = true
    const halo = new THREE.Mesh(
      new THREE.TubeGeometry(road, 350, 0.3, 12),
      new THREE.MeshBasicMaterial({
        color: gold,
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )

    // The curtain: a strip from the road down to the floor, gold at the top
    // and fading to nothing, like the shaded area under a stage profile.
    const SAMPLES = 500
    const positions = new Float32Array((SAMPLES + 1) * 6)
    const colors = new Float32Array((SAMPLES + 1) * 8)
    const indices: number[] = []
    const point = new THREE.Vector3()
    for (let i = 0; i <= SAMPLES; i++) {
      road.getPoint(i / SAMPLES, point)
      positions.set([point.x, point.y, point.z, point.x, 0, point.z], i * 6)
      colors.set([gold.r, gold.g, gold.b, 0.22, gold.r, gold.g, gold.b, 0], i * 8)
      if (i < SAMPLES) {
        const a = i * 2
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
      }
    }
    const curtainGeometry = new THREE.BufferGeometry()
    curtainGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    curtainGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 4))
    curtainGeometry.setIndex(indices)
    const curtain = new THREE.Mesh(
      curtainGeometry,
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    )
    scene.add(curtain, tube, halo)

    // ---- Stretched timeline. Six of the races fall in August and September,
    // so on a plain calendar the marks crowd one side. Instead each race is
    // pulled most of the way towards an even spacing along the road (measured
    // by length), and the dates in between follow piecewise, so busy weeks
    // get more road and quiet months less. Months stay in order and every
    // race stays inside its month, because the month names use the same
    // stretch.
    const EVEN = 0.8 // 0 = true calendar spacing, 1 = perfectly even
    const roadLength = road.getLength()
    const lengths = road.getLengths(1000)
    const alongRoad = (t: number) => {
      const i = t * 1000
      const lo = Math.floor(i)
      const hi = Math.min(1000, lo + 1)
      return (lengths[lo] + (lengths[hi] - lengths[lo]) * (i - lo)) / roadLength
    }
    const roadStart = alongRoad(roadAt(0))
    const roadEnd = alongRoad(roadAt(1))
    const firstSpot = alongRoad(roadAt(0.06))
    const lastSpot = alongRoad(roadAt(0.89))
    const keys: [number, number][] = [[0, roadStart]]
    races.forEach((race, i) => {
      const season = seasonPosition(race.start) / 100
      const even = firstSpot + ((lastSpot - firstSpot) * i) / Math.max(1, races.length - 1)
      keys.push([season, THREE.MathUtils.lerp(alongRoad(roadAt(season)), even, EVEN)])
    })
    keys.push([1, roadEnd])
    /** Season fraction (0 = 1 April, 1 = 1 October) → position along the road (by length, 0…1). */
    const stretched = (season: number) => {
      for (let k = 1; k < keys.length; k++) {
        const [t1, a1] = keys[k]
        const [t0, a0] = keys[k - 1]
        if (season <= t1) return a0 + ((a1 - a0) * (season - t0)) / Math.max(1e-6, t1 - t0)
      }
      return roadEnd
    }

    // ---- Month names, on the floor just inside the road.
    const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' })
    const fadingLabels: CSS2DObject[] = []
    for (const m of ['04', '05', '06', '07', '08', '09']) {
      const iso = `2027-${m}-15`
      const p = road.getPointAt(stretched(seasonPosition(iso) / 100))
      const el = document.createElement('span')
      el.className = 'race-orbit-3d__month'
      el.textContent = monthFormat.format(new Date(`${iso}T00:00:00Z`))
      const label = new CSS2DObject(el)
      label.position.set(p.x * 0.84, 0.05, NEAR_Z - (NEAR_Z - p.z) * 0.88)
      scene.add(label)
      fadingLabels.push(label)
    }

    // ---- Race markers: an extruded P on a thin stem.
    const silverMaterial = new THREE.MeshStandardMaterial({ color: silver, metalness: 0.85, roughness: 0.28 })
    const goldMaterial = new THREE.MeshStandardMaterial({
      color: gold,
      metalness: 1,
      roughness: 0.22,
      emissive: goldDeep,
      emissiveIntensity: 0.25,
      fog: false, // the selected race stays bright, however far back it is
    })
    const stemMaterial = new THREE.MeshStandardMaterial({ color: silver, metalness: 0.6, roughness: 0.4 })
    const hitMaterial = new THREE.MeshBasicMaterial({ visible: false })

    type Marker = { group: THREE.Group; mark: THREE.Mesh; hit: THREE.Mesh; top: THREE.Vector3; baseY: number }
    const markers: Marker[] = []
    const markGeometry = { current: null as THREE.BufferGeometry | null }
    const markerLayer = new THREE.Group()
    scene.add(markerLayer)

    races.forEach((race, i) => {
      const p = road.getPointAt(stretched(seasonPosition(race.start) / 100))
      const group = new THREE.Group()
      group.position.copy(p)

      const stemHeight = 1.6
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, stemHeight, 8), stemMaterial)
      stem.position.y = stemHeight / 2
      stem.castShadow = true

      const mark = new THREE.Mesh(undefined, silverMaterial)
      mark.position.y = stemHeight + 1.15
      mark.castShadow = true

      const hit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 1.2), hitMaterial)
      hit.position.y = mark.position.y
      hit.userData.index = i

      group.add(stem, mark, hit)
      // Near marks would grow huge in perspective; scale them towards an even size.
      group.scale.setScalar(THREE.MathUtils.clamp(Math.sqrt(p.distanceTo(cameraBase) / 28), 0.62, 1.05))
      markerLayer.add(group)
      markers.push({ group, mark, hit, top: new THREE.Vector3(), baseY: mark.position.y })
    })

    // The P comes from the logo file; the markers appear once it's loaded.
    let cancelled = false
    fetch(`${import.meta.env.BASE_URL}Prolog_Logo_Print_Black.svg`)
      .then((r) => r.text())
      .then((svg) => {
        if (cancelled) return
        const shapes = new SVGLoader().parse(svg).paths.flatMap((path) => SVGLoader.createShapes(path))
        const geometry = new THREE.ExtrudeGeometry(shapes, {
          depth: 90,
          bevelEnabled: true,
          bevelThickness: 14,
          bevelSize: 10,
          bevelSegments: 3,
          curveSegments: 24,
        })
        geometry.center()
        const scale = 2.7 / 1059 // the logo's viewBox width
        geometry.scale(scale, -scale, scale) // SVG y points down
        geometry.computeVertexNormals()
        markGeometry.current = geometry
        for (const m of markers) m.mark.geometry = geometry
        applySelectionRef.current(false)
      })
      .catch(() => {})

    // ---- Selection
    function applySelection() {
      markers.forEach((m, i) => {
        const on = i === selectedRef.current
        m.mark.material = on ? goldMaterial : silverMaterial
      })
    }
    applySelection()

    // ---- Pointer: parallax, hover and click
    const pointer = new THREE.Vector2(9, 9) // off-screen until the pointer arrives
    const lean = new THREE.Vector2()
    const raycaster = new THREE.Raycaster()
    let hovered: number | null = null
    let lastCard = { x: -1, y: -1, i: -1 }

    const onPointerMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect()
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      if (!reduceMotion && e.pointerType === 'mouse') lean.copy(pointer)
      wake()
    }
    const onPointerLeave = () => {
      pointer.set(9, 9)
      lean.set(0, 0)
      wake()
    }
    const onClick = () => {
      if (hovered !== null) onSelectRef.current(hovered)
      else onBackgroundRef.current()
    }
    host.addEventListener('pointermove', onPointerMove)
    host.addEventListener('pointerleave', onPointerLeave)
    host.addEventListener('click', onClick)

    // ---- Size. Seeing the whole season, the camera is framed on the band at
    // the bottom of the hero (where the road sits); the view then extends
    // upwards over the rest of the hero, so the title and featured race float
    // over the same scene. Close up on a race, it is centred on the hero
    // instead; `view` blends between the two (0 = band, 1 = centred).
    const size = { width: 0, height: 0, band: 0 }
    let view = 0
    let projectedView = -1
    function applyProjection() {
      const { width, height, band } = size
      if (!width) return
      const fullHeight = THREE.MathUtils.lerp(band, height, view)
      camera.aspect = width / fullHeight
      // A fixed horizontal view, so the road keeps its width whatever the
      // band's height; a taller band just gives the climb more room.
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(TAN_HALF_FOV / camera.aspect))
      camera.setViewOffset(width, fullHeight, 0, fullHeight - height, width, height)
      camera.updateProjectionMatrix()
      projectedView = view
    }
    const resize = () => {
      const r = host.getBoundingClientRect()
      const { width, height } = r
      if (!width || !height) return
      const band = bandRef.current?.getBoundingClientRect()
      size.width = width
      size.height = height
      size.band = band ? THREE.MathUtils.clamp(r.bottom - band.top, 200, height) : height
      renderer.setSize(width, height)
      labels.setSize(width, height)
      applyProjection()
      wake()
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)

    // ---- Loop: runs only while the scene is on screen and the tab is visible.
    const clock = new THREE.Clock()
    let frame = 0
    let visible = true
    let idleFrames = 0
    const target = new THREE.Vector3()
    const lookTarget = new THREE.Vector3()
    const projected = new THREE.Vector3()
    const away = new THREE.Vector3()
    const side = new THREE.Vector3()
    const forward = new THREE.Vector3()
    const horizonPoint = new THREE.Vector3()
    let skyAt = -1

    // A flight eases the camera from where it was to where it should be.
    const flight = { start: -1, from: new THREE.Vector3(), fromLook: new THREE.Vector3(), fromView: 0 }
    function startFlight() {
      flight.start = performance.now() / 1000
      flight.from.copy(camera.position)
      flight.fromLook.copy(look)
      flight.fromView = view
      wake()
    }

    /** Where the camera should be and look right now. */
    function aim() {
      const m = markers[selectedRef.current]
      if (focusedRef.current && m) {
        // In front of the P, from the side the viewer sees it, a little above
        // it, and turned so the P sits left of centre.
        const p = m.group.position
        const s = m.group.scale.x
        const markY = p.y + m.baseY * s
        const d = FOCUS_DISTANCE * s
        away.set(cameraBase.x - p.x, 0, cameraBase.z - p.z).normalize()
        side.set(away.z, 0, -away.x) // the camera's right
        target
          .copy(p)
          .addScaledVector(away, d)
          .addScaledVector(side, lean.x * 0.5 * s)
          .setY(markY + (1.1 + lean.y * 0.3) * s)
        lookTarget
          .copy(p)
          .addScaledVector(side, FOCUS_X * TAN_HALF_FOV * d)
          .setY(markY - 0.15 * s)
        return 1
      }
      // The whole season: lean towards the pointer and, a little, towards the selected race.
      const chosen = m?.group.position
      target.set(
        cameraBase.x + lean.x * 1.1 + (chosen ? chosen.x * 0.06 : 0),
        cameraBase.y + lean.y * 0.4,
        cameraBase.z,
      )
      lookTarget.set(lookBase.x + (chosen ? chosen.x * 0.1 : 0), lookBase.y, lookBase.z)
      return 0
    }

    function tick() {
      frame = 0
      const dt = Math.min(clock.getDelta(), 0.05)
      const time = clock.elapsedTime

      // Camera
      const goalView = aim()
      const progress = flight.start < 0 || reduceMotion ? 1 : (performance.now() / 1000 - flight.start) / FLIGHT
      if (progress < 1) {
        const e = easeInOut(Math.max(0, progress))
        camera.position.lerpVectors(flight.from, target, e)
        look.lerpVectors(flight.fromLook, lookTarget, e)
        view = THREE.MathUtils.lerp(flight.fromView, goalView, e)
      } else {
        flight.start = -1
        const ease = reduceMotion ? 1 : 1 - Math.pow(0.02, dt)
        camera.position.lerp(target, ease)
        look.lerp(lookTarget, ease)
        view = goalView
      }
      if (view !== projectedView) applyProjection()
      camera.lookAt(look)
      camera.updateMatrixWorld()

      // Keep the sky's glow on the horizon (straight ahead, at eye level, far off).
      camera.getWorldDirection(forward).setY(0).normalize()
      horizonPoint.copy(camera.position).addScaledVector(forward, 4000).project(camera)
      const at = (1 - horizonPoint.y) / 2
      if (Math.abs(at - skyAt) > 0.002) {
        skyAt = at
        paintSky(at)
      }

      // Markers face the camera; the selected one turns slowly and bobs.
      markers.forEach((m, i) => {
        const pos = m.group.position
        const facing = Math.atan2(camera.position.x - pos.x, camera.position.z - pos.z)
        if (i === selectedRef.current && !reduceMotion) {
          m.mark.rotation.y = facing + Math.sin(time * 0.9) * 0.7
          m.mark.position.y = m.baseY + Math.sin(time * 2) * 0.06
        } else {
          m.mark.rotation.y = facing
          m.mark.position.y = m.baseY
        }
        const scale = i === hovered ? 1.18 : i === selectedRef.current ? 1.12 : 1
        m.mark.scale.setScalar(THREE.MathUtils.lerp(m.mark.scale.x, scale, reduceMotion ? 1 : 0.2))
      })

      // Labels fade with distance, like everything else in the fog.
      for (const label of fadingLabels) {
        const d = label.getWorldPosition(projected).distanceTo(camera.position)
        const fade = THREE.MathUtils.clamp(1.25 - (d - 12) / 26, 0.25, 1)
        label.element.style.opacity = String(fade)
      }

      // Hover
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(markers.map((m) => m.hit), false)[0]
      const next = hit ? (hit.object.userData.index as number) : null
      host.style.cursor = next === null ? '' : 'pointer'
      if (next !== hovered) {
        hovered = next
        if (next === null) {
          onHoverRef.current(null)
          lastCard = { x: -1, y: -1, i: -1 }
        }
      }
      if (hovered !== null) {
        const m = markers[hovered]
        m.mark.getWorldPosition(m.top)
        m.top.y += 1.15
        projected.copy(m.top).project(camera)
        const r = host.getBoundingClientRect()
        const x = Math.round(((projected.x + 1) / 2) * r.width)
        const y = Math.round(((1 - projected.y) / 2) * r.height)
        if (x !== lastCard.x || y !== lastCard.y || hovered !== lastCard.i) {
          lastCard = { x, y, i: hovered }
          onHoverRef.current({ index: hovered, x, y })
        }
      }

      renderer.render(scene, camera)
      labels.render(scene, camera)

      // The selected P keeps turning, so the loop runs while the scene is on
      // screen. With reduced motion nothing moves: draw a few frames, then
      // wait for the pointer or a new selection to wake it.
      idleFrames = reduceMotion ? idleFrames + 1 : 0
      if (visible && idleFrames < 3) frame = requestAnimationFrame(tick)
    }

    function wake() {
      idleFrames = 0
      if (!frame && visible && !document.hidden) {
        clock.getDelta()
        frame = requestAnimationFrame(tick)
      }
    }
    applySelectionRef.current = (fly) => {
      applySelection()
      resize() // the featured race's text may have changed height
      if (fly) startFlight()
    }

    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    inView.observe(host)
    const onVisibility = () => !document.hidden && wake()
    document.addEventListener('visibilitychange', onVisibility)

    resize()
    wake()

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      inView.disconnect()
      resizeObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      host.removeEventListener('pointermove', onPointerMove)
      host.removeEventListener('pointerleave', onPointerLeave)
      host.removeEventListener('click', onClick)
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry?.dispose()
      })
      markGeometry.current?.dispose()
      for (const material of [
        silverMaterial,
        goldMaterial,
        stemMaterial,
        hitMaterial,
        tube.material,
        halo.material,
        curtain.material,
        floor.material,
      ]) {
        ;(material as THREE.Material).dispose()
      }
      sky.dispose()
      envTexture.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      labels.domElement.remove()
    }
    // Built once per mount: `races` is a constant list, and the callbacks,
    // selection and band arrive through refs.
  }, [races, bandRef])

  if (!supported) return null
  return <div className="race-orbit-3d" ref={hostRef} aria-hidden="true" />
}

export default RaceOrbit3D
