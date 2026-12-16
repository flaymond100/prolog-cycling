import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { seasonPosition, type Race } from '../data/races'
import './RaceOrbit3D.css'

/**
 * The race calendar as a WebGL scene (Three.js), loaded only on the Races
 * page on wide screens (see Races.tsx).
 *
 * The 2027 season is a glowing gold road: it starts near the viewer on the
 * left (1 April), rolls back over gentle hills towards the horizon through
 * the summer, and returns on the right (1 October). Each race stands on it as
 * an extruded Prolog "P" (the logo file, public/Prolog_Logo_Print_Black.svg).
 * Fog fades the far end into the distance. The selected race is gold and
 * slowly turns; the camera follows the pointer a little and leans towards
 * the selected race. All motion stops for prefers-reduced-motion.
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
  onSelect: (index: number) => void
  onHover: (hover: OrbitHover | null) => void
}

/* Road shape, in scene units. */
const HALF_WIDTH = 6.2 // how far left/right the near ends reach
const REACH = 26 // how far back the road goes
const NEAR_Z = 3 // depth of the near ends
const HILLS = 0.6 // height of the rolling hills

class SeasonRoad extends THREE.Curve<THREE.Vector3> {
  constructor() {
    super()
  }

  getPoint(t: number, target = new THREE.Vector3()) {
    const phi = Math.PI * (1 - t)
    const far = Math.sin(phi)
    return target.set(
      HALF_WIDTH * Math.cos(phi),
      0.08 + HILLS * Math.sin(t * Math.PI * 5) * far * far,
      NEAR_Z - REACH * far,
    )
  }
}

const cssColor = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback

/** A soft round fade, used to let the floor dissolve before its edges. */
function radialAlpha(): THREE.Texture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.55, '#888')
  g.addColorStop(1, '#000')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(canvas)
}

/** Whether this browser can draw WebGL at all. */
function canUseWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

function RaceOrbit3D({ races, selected, onSelect, onHover }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [supported] = useState(canUseWebGL)
  // Callbacks and selection reach the render loop through refs, so the scene
  // is built once and never torn down on re-render.
  const selectedRef = useRef(selected)
  const onSelectRef = useRef(onSelect)
  const onHoverRef = useRef(onHover)
  const applySelectionRef = useRef<() => void>(() => {})

  useEffect(() => {
    onSelectRef.current = onSelect
    onHoverRef.current = onHover
  }, [onSelect, onHover])

  useEffect(() => {
    selectedRef.current = selected
    applySelectionRef.current()
  }, [selected])

  useEffect(() => {
    const hostEl = hostRef.current
    if (!hostEl) return
    const host: HTMLDivElement = hostEl

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return // No WebGL after all: the scene stays empty; the race list still works.
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const gold = new THREE.Color(cssColor('--color-gold', '#E2BB7A'))
    const goldDeep = new THREE.Color(cssColor('--color-gold-400', '#D3A45C'))
    const silver = new THREE.Color(cssColor('--color-on-dark-muted', '#D9D2C7'))
    const espresso = new THREE.Color(cssColor('--color-espresso', '#241A12'))
    const floorColor = new THREE.Color(cssColor('--color-espresso-raised', '#33261B')).lerp(espresso, 0.6)
    const fogColor = espresso.clone().lerp(floorColor, 0.5)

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
    scene.fog = new THREE.Fog(fogColor, 20, 62)

    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTexture

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200)
    const cameraBase = new THREE.Vector3(0, 7.5, 14)
    const lookBase = new THREE.Vector3(0, 0, -9)
    const look = lookBase.clone()
    camera.position.copy(cameraBase)

    // ---- Light
    scene.add(new THREE.HemisphereLight(silver, floorColor, 0.35))
    const sun = new THREE.DirectionalLight(0xfff1dd, 1.3)
    sun.position.set(-7, 12, 9)
    sun.target.position.set(0, 0, -8)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 20, bottom: -20, near: 1, far: 60 })
    sun.shadow.bias = -0.0004
    scene.add(sun, sun.target)
    const horizonGlow = new THREE.PointLight(gold, 40, 30, 1.6)
    horizonGlow.position.set(0, 2.5, -20)
    scene.add(horizonGlow)

    // ---- Floor: fades out before its edges so it melts into the page.
    const floorTexture = radialAlpha()
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 90),
      new THREE.MeshStandardMaterial({
        color: floorColor,
        roughness: 0.95,
        metalness: 0,
        transparent: true,
        alphaMap: floorTexture,
      }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.set(0, 0, -10)
    floor.receiveShadow = true
    scene.add(floor)

    // ---- The road: a gold tube, plus a wider soft halo around it.
    const road = new SeasonRoad()
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(road, 600, 0.09, 16),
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
      new THREE.TubeGeometry(road, 300, 0.32, 12),
      new THREE.MeshBasicMaterial({
        color: gold,
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    scene.add(tube, halo)

    // ---- Month names, lying just inside the road.
    const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' })
    const fadingLabels: CSS2DObject[] = []
    for (const m of ['04', '05', '06', '07', '08', '09']) {
      const iso = `2027-${m}-15`
      const p = road.getPoint(seasonPosition(iso) / 100)
      const el = document.createElement('span')
      el.className = 'race-orbit-3d__month'
      el.textContent = monthFormat.format(new Date(`${iso}T00:00:00Z`))
      const label = new CSS2DObject(el)
      // Pull towards the middle of the loop.
      label.position.set(p.x * 0.78, p.y, NEAR_Z - (NEAR_Z - p.z) * 0.86)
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

    type Marker = {
      group: THREE.Group
      mark: THREE.Mesh
      hit: THREE.Mesh
      day: CSS2DObject
      top: THREE.Vector3
      baseY: number
    }
    const markers: Marker[] = []
    const markGeometry = { current: null as THREE.BufferGeometry | null }
    const markerLayer = new THREE.Group()
    scene.add(markerLayer)

    const dayCount = (a: Race, b?: Race) =>
      b ? Math.abs(Date.parse(a.start) - Date.parse(b.start)) / 86_400_000 : Infinity

    races.forEach((race, i) => {
      const t = seasonPosition(race.start) / 100
      const p = road.getPoint(t)
      // Races close together (a week apart is close once they're far away)
      // move apart: along the road at the back, where it runs sideways, and
      // to either side of it near the viewer, where it runs towards them.
      const side = dayCount(race, races[i - 1]) <= 9 ? 1 : dayCount(race, races[i + 1]) <= 9 ? -1 : 0
      if (side) {
        const far = Math.sin(Math.PI * t)
        const tangent = road.getTangent(t).setY(0).normalize()
        const normal = new THREE.Vector3(-tangent.z, 0, tangent.x)
        p.addScaledVector(tangent, side * 0.9 * far * far).addScaledVector(normal, side * 1.0 * (1 - far * far))
      }
      const group = new THREE.Group()
      group.position.copy(p)

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 8), stemMaterial)
      stem.position.y = 0.45
      stem.castShadow = true

      const mark = new THREE.Mesh(undefined, silverMaterial)
      mark.position.y = 1.25
      mark.castShadow = true

      const hit = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 0.8), hitMaterial)
      hit.position.y = 1.2
      hit.userData.index = i

      const el = document.createElement('span')
      el.className = 'race-orbit-3d__day'
      el.textContent = race.day.split('–')[0]
      const day = new CSS2DObject(el)
      day.position.set(0, 2.05, 0)

      group.add(stem, mark, hit, day)
      markerLayer.add(group)
      markers.push({ group, mark, hit, day, top: new THREE.Vector3(), baseY: mark.position.y })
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
        const scale = 1.15 / 1059 // the logo's viewBox width
        geometry.scale(scale, -scale, scale) // SVG y points down
        geometry.computeVertexNormals()
        markGeometry.current = geometry
        for (const m of markers) m.mark.geometry = geometry
        applySelection()
      })
      .catch(() => {})

    // ---- Selection
    function applySelection() {
      markers.forEach((m, i) => {
        const on = i === selectedRef.current
        m.mark.material = on ? goldMaterial : silverMaterial
        m.day.element.classList.toggle('is-on', on)
      })
    }
    applySelectionRef.current = applySelection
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
    }
    host.addEventListener('pointermove', onPointerMove)
    host.addEventListener('pointerleave', onPointerLeave)
    host.addEventListener('click', onClick)

    // ---- Size
    const resize = () => {
      const { width, height } = host.getBoundingClientRect()
      if (!width || !height) return
      renderer.setSize(width, height)
      labels.setSize(width, height)
      camera.aspect = width / height
      // Keep the whole road in frame on narrower screens.
      camera.fov = width / height < 2.2 ? 34 : 30
      camera.updateProjectionMatrix()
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
    const projected = new THREE.Vector3()

    function tick() {
      frame = 0
      const dt = Math.min(clock.getDelta(), 0.05)
      const time = clock.elapsedTime

      // Camera: lean towards the pointer and, a little, towards the selected race.
      const chosen = markers[selectedRef.current]?.group.position
      target.set(
        cameraBase.x + lean.x * 1.1 + (chosen ? chosen.x * 0.08 : 0),
        cameraBase.y + lean.y * 0.45,
        cameraBase.z,
      )
      const ease = reduceMotion ? 1 : 1 - Math.pow(0.02, dt)
      camera.position.lerp(target, ease)
      look.lerp(
        new THREE.Vector3(lookBase.x + (chosen ? chosen.x * 0.12 : 0), lookBase.y, lookBase.z),
        ease,
      )
      camera.lookAt(look)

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
      const chosenLabel = markers[selectedRef.current]?.day
      for (const label of [...fadingLabels, ...markers.map((m) => m.day)]) {
        const d = label.getWorldPosition(projected).distanceTo(camera.position)
        const fade = THREE.MathUtils.clamp(1.25 - (d - 12) / 26, 0.25, 1)
        label.element.style.opacity = String(label === chosenLabel ? 1 : fade)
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
        m.top.y += 0.55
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
    applySelectionRef.current = () => {
      applySelection()
      wake()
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
      for (const material of [silverMaterial, goldMaterial, stemMaterial, hitMaterial, tube.material, halo.material, floor.material]) {
        ;(material as THREE.Material).dispose()
      }
      floorTexture.dispose()
      envTexture.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      labels.domElement.remove()
    }
    // Built once per mount: `races` is a constant list, and the callbacks and
    // selection arrive through refs.
  }, [races])

  if (!supported) return null
  return <div className="race-orbit-3d" ref={hostRef} aria-hidden="true" />
}

export default RaceOrbit3D
