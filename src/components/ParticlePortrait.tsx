import { useEffect, useRef, useState } from 'react'

interface ParticlePortraitProps {
  src: string
  alt: string
  className?: string
}

interface P { x: number; y: number; hx: number; hy: number; vx: number; vy: number; r: number; g: number; b: number }

const SETTLE_MS = 2600 // how long the particles swarm before the real photo fades in

// The headshot assembles itself out of particles in the photo's own colours, then resolves into
// the real photo. Until it resolves, particles scatter away from the pointer.
// Visitors who prefer reduced motion just get the photo.
export default function ParticlePortrait({ src, alt, className = '' }: ParticlePortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [revealed, setRevealed] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    if (revealed) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let particles: P[] = []
    let raf = 0
    let w = 0, h = 0, size = 1.5
    const pointer = { x: -9999, y: -9999 }
    const start = performance.now()

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width; h = r.height
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const build = (img: HTMLImageElement) => {
      const cols = w < 220 ? 64 : 88
      const off = document.createElement('canvas')
      off.width = cols; off.height = cols
      const o = off.getContext('2d', { willReadFrequently: true })!
      o.drawImage(img, 0, 0, cols, cols)
      const data = o.getImageData(0, 0, cols, cols).data
      size = (w / cols) * 1.25
      particles = []
      for (let y = 0; y < cols; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4
          const hx = ((x + 0.5) / cols) * w
          const hy = ((y + 0.5) / cols) * h
          particles.push({ hx, hy, x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0, r: data[i], g: data[i + 1], b: data[i + 2] })
        }
      }
    }

    const frame = () => {
      ctx.clearRect(0, 0, w, h)
      const R = 60
      for (const p of particles) {
        p.vx += (p.hx - p.x) * 0.03
        p.vy += (p.hy - p.y) * 0.03
        const dx = p.x - pointer.x, dy = p.y - pointer.y
        const d2 = dx * dx + dy * dy
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1
          const f = (1 - d / R) * 4
          p.vx += (dx / d) * f; p.vy += (dy / d) * f
        }
        p.vx *= 0.87; p.vy *= 0.87
        p.x += p.vx; p.y += p.vy
        ctx.fillStyle = `rgb(${p.r},${p.g},${p.b})`
        ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size)
      }
      raf = requestAnimationFrame(frame)
    }

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top
    }
    const onLeave = () => { pointer.x = pointer.y = -9999 }
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)

    let timer = 0
    const img = new Image()
    img.onload = () => {
      resize()
      build(img)
      raf = requestAnimationFrame(frame)
      timer = window.setTimeout(() => setRevealed(true), Math.max(0, SETTLE_MS - (performance.now() - start)))
    }
    img.onerror = () => setRevealed(true)
    img.src = src

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [src, revealed])

  return (
    <div className={`relative overflow-hidden rounded-[1.75rem] border border-border/60 bg-surface shadow-glow-lg ${className}`}>
      <img
        src={src}
        alt={alt}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms] ease-out ${revealed ? 'opacity-100' : 'opacity-0'}`}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full transition-opacity duration-[1400ms] ease-out ${revealed ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
      />
    </div>
  )
}
