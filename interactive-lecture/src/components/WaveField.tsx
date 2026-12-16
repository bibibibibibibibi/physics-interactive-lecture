import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { Pause, Play } from 'lucide-react'
import './wave-field.css'

interface WaveFieldProps {
  className?: string
  controls?: false | 'motion'
  pointerSurface?: RefObject<HTMLElement | null>
}

interface PointerRipple {
  x: number
  y: number
  startedAt: number
}

const tau = 2 * Math.PI
const ringBands = [[0, .91, 1.12], [.095, .43, .76], [.2, .31, .63], [.5, .7, .86], [.62, .34, .67]]
const fringeBands = [[-.19, .33, .65], [0, .91, .98], [.19, .33, .65]]
const pointerBands = [[0, .54, 1.1], [115, .33, .85], [230, .18, .65]]
const rippleLifetime = 1400

function addFringe(path: Path2D, a: number, b: number, limit: number, sign: number) {
  const steps = 48
  const dy = (2 * limit) / steps
  const thirdStep = dy / 3
  let previousX = sign * a * Math.hypot(1, limit / b)
  let previousSlope = sign * (a / b) * (-limit / b) / Math.hypot(1, limit / b)
  path.moveTo(previousX, -limit)

  // Use the exact tangent at each sample so adjacent cubic segments meet smoothly.
  for (let step = 1; step <= steps; step++) {
    const previousY = -limit + (step - 1) * dy
    const y = previousY + dy
    const ratio = y / b
    const norm = Math.hypot(1, ratio)
    const x = sign * a * norm
    const slope = sign * (a / b) * ratio / norm
    path.bezierCurveTo(previousX + previousSlope * thirdStep, previousY + thirdStep,
      x - slope * thirdStep, y - thirdStep, x, y)
    previousX = x
    previousSlope = slope
  }
}

function waveScene(width: number, height: number) {
  const separation = width * .66
  const focus = separation / 2
  const spacing = 53 * Math.max(.67, Math.min(width / 920, height / 440))
  const reach = Math.hypot(width, height)
  const wash = Math.min(height * .54, width * .39)
  const limit = height * .75
  const fringes = fringeBands.map(([offset, opacity, weight]) => {
    const path = new Path2D()
    for (let order = 1; order * spacing < separation; order++) {
      const a = (order + offset) * spacing / 2
      if (a >= focus) continue
      const b = Math.sqrt(focus ** 2 - a ** 2)
      addFringe(path, a, b, limit, -1)
      addFringe(path, a, b, limit, 1)
    }
    return { path, opacity, weight }
  })
  return { width, height, focus, spacing, reach, wash, limit, fringes }
}

function drawPointerRipples(context: CanvasRenderingContext2D, scene: ReturnType<typeof waveScene>,
  ripples: readonly PointerRipple[], time: number) {
  const spread = Math.min(130, Math.min(scene.width, scene.height) * .2)

  for (const { x, y, startedAt } of ripples) {
    const age = time - startedAt
    const hue = 232 - 39 * x / scene.width
    context.strokeStyle = `hsl(${hue}, 76%, 56%)`
    for (const [delay, opacity, weight] of pointerBands) {
      const progress = (age - delay) / rippleLifetime
      if (progress < 0 || progress >= 1) continue
      context.globalAlpha = opacity * Math.min(1, .08 + progress * 8) * (1 - progress) ** 1.8
      context.lineWidth = weight
      context.beginPath()
      context.arc(x, y, 4 + spread * progress, 0, tau)
      context.stroke()
    }
  }
  context.globalAlpha = 1
}

function drawWaveField(context: CanvasRenderingContext2D, scene: ReturnType<typeof waveScene>, phase: number,
  ripples: readonly PointerRipple[] = [], time = 0) {
  const { width, height, focus, spacing, reach, wash, limit, fringes } = scene
  context.clearRect(0, 0, width, height)
  context.save()
  context.translate(width * .5, height * .57)
  context.rotate(-.27)

  for (const sign of [-1, 1]) {
    const x = sign * focus
    const glow = context.createRadialGradient(x, 0, 0, x, 0, wash)
    glow.addColorStop(0, sign < 0 ? '#3569ff25' : '#2bd7f02a')
    glow.addColorStop(.42, sign < 0 ? '#7c81ff10' : '#46b8ff1a')
    glow.addColorStop(1, '#8faaff00')
    context.fillStyle = glow
    context.fillRect(x - wash, -wash, wash * 2, wash * 2)

    const rings = context.createRadialGradient(x, 0, 0, x, 0, reach * .58)
    rings.addColorStop(0, sign < 0 ? '#295cdd' : '#0b9dbc')
    rings.addColorStop(.32, sign < 0 ? '#5f6de9b0' : '#1f90d7b0')
    rings.addColorStop(.74, sign < 0 ? '#6e93e843' : '#328ee94d')
    rings.addColorStop(1, '#6f98f000')
    context.strokeStyle = rings
    for (const [fraction, opacity, weight] of ringBands) {
      context.beginPath()
      for (let radius = spacing * phase; radius < reach * .59; radius += spacing) {
        const ring = radius + fraction * spacing
        context.moveTo(x + ring, 0)
        context.arc(x, 0, ring, 0, tau)
      }
      context.globalAlpha = opacity
      context.lineWidth = weight
      context.stroke()
    }
    context.globalAlpha = 1
  }

  const fringeColors = context.createLinearGradient(0, -height * .63, 0, height * .63)
  fringeColors.addColorStop(0, '#567aff00')
  fringeColors.addColorStop(.25, '#567afa52')
  fringeColors.addColorStop(.5, '#5a67e881')
  fringeColors.addColorStop(.76, '#299ecd53')
  fringeColors.addColorStop(1, '#299ecd00')
  context.strokeStyle = fringeColors
  for (const { path, opacity, weight } of fringes) {
    context.globalAlpha = opacity
    context.lineWidth = weight
    context.stroke(path)
  }
  context.globalAlpha = .8
  context.lineWidth = 1
  context.beginPath()
  context.moveTo(0, -limit)
  context.lineTo(0, limit)
  context.stroke()
  context.globalAlpha = 1

  for (const sign of [-1, 1]) {
    context.fillStyle = sign < 0 ? '#3366ee' : '#139bbf'
    context.beginPath()
    context.arc(sign * focus, 0, 3.2, 0, tau)
    context.fill()
    context.strokeStyle = sign < 0 ? '#3d68e766' : '#19a7c16b'
    context.lineWidth = 1
    context.beginPath()
    context.arc(sign * focus, 0, 8.5, 0, tau)
    context.stroke()
  }
  context.restore()

  drawPointerRipples(context, scene, ripples, time)

  context.save()
  context.globalCompositeOperation = 'destination-out'
  context.translate(width * .5, height * .5)
  context.scale(width * .41, height * .51)
  const fade = context.createRadialGradient(0, 0, 0, 0, 0, 1)
  fade.addColorStop(0, '#000a')
  fade.addColorStop(.45, '#0007')
  fade.addColorStop(1, '#0000')
  context.fillStyle = fade
  context.fillRect(-1, -1, 2, 2)
  context.restore()
}

export default function WaveField({ className, controls = false, pointerSurface }: WaveFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const phase = useRef(.34)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = (event: MediaQueryListEvent) => setPlaying(!event.matches)
    preference.addEventListener('change', change)
    return () => preference.removeEventListener('change', change)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    let scene: ReturnType<typeof waveScene> | null = null
    let visible = false
    let frame: number | null = null
    let previousTime: number | null = null
    const surface = controls && playing ? pointerSurface?.current : null
    const ripples: PointerRipple[] = []
    let lastRipple: PointerRipple | undefined

    const movePointer = (event: PointerEvent) => {
      if (!scene || !visible || document.hidden || event.buttons ||
        (event.pointerType !== 'mouse' && event.pointerType !== 'pen')) return
      const startedAt = performance.now()
      if (lastRipple && startedAt - lastRipple.startedAt < 105) return
      const bounds = canvas.getBoundingClientRect()
      const x = event.clientX - bounds.left
      const y = event.clientY - bounds.top
      if (lastRipple && Math.hypot(x - lastRipple.x, y - lastRipple.y) < 22) return
      lastRipple = { x, y, startedAt }
      if (ripples.length >= 10) ripples.shift()
      ripples.push(lastRipple)
    }
    const leavePointer = () => { lastRipple = undefined }

    const syncMotion = () => {
      if (controls && playing && visible && !document.hidden && scene) {
        if (frame === null) frame = requestAnimationFrame(tick)
      } else {
        if (frame !== null) cancelAnimationFrame(frame)
        frame = previousTime = null
      }
    }
    const tick = (time: number) => {
      frame = null
      const elapsed = previousTime === null ? 34 : time - previousTime
      if (scene && elapsed >= 32) {
        phase.current = (phase.current + Math.min(elapsed, 65) * .00033) % 1
        previousTime = time
        while (ripples[0] && time - ripples[0].startedAt >= rippleLifetime + 230) ripples.shift()
        drawWaveField(context, scene, phase.current, ripples, time)
      }
      syncMotion()
    }
    const resize = () => {
      const { clientWidth: width, clientHeight: height } = canvas
      if (!width || !height) return
      const dpr = Math.min(window.devicePixelRatio || 1, Math.sqrt(12_000_000 / (width * height)))
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
      scene = waveScene(width, height)
      ripples.length = 0
      leavePointer()
      drawWaveField(context, scene, phase.current)
      syncMotion()
    }

    const resizeObserver = new ResizeObserver(resize)
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncMotion()
    })
    resizeObserver.observe(canvas)
    intersectionObserver.observe(canvas)
    document.addEventListener('visibilitychange', syncMotion)
    surface?.addEventListener('pointermove', movePointer, { passive: true })
    surface?.addEventListener('pointerleave', leavePointer)
    resize()
    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      document.removeEventListener('visibilitychange', syncMotion)
      surface?.removeEventListener('pointermove', movePointer)
      surface?.removeEventListener('pointerleave', leavePointer)
    }
  }, [controls, playing, pointerSurface])

  const motionLabel = playing ? '暂停背景动效' : '播放背景动效'
  return (
    <div className={className ? `wave-field ${className}` : 'wave-field'}>
      <canvas className="wave-field-canvas" ref={canvasRef} aria-hidden="true" />
      {controls && <button type="button" className="wave-field-motion" aria-label={motionLabel} title={motionLabel}
        onClick={() => setPlaying(previous => !previous)}>
        {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
      </button>}
    </div>
  )
}
