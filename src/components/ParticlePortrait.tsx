import { useEffect, useRef } from 'react'

interface ParticlePortraitProps {
  src: string
  alt: string
  className?: string
}

interface P { x: number; y: number; hx: number; hy: number; vx: number; vy: number; s: number; c: number }

// Draws the portrait out of particles: they swarm in from random spots, settle into the sketch,
// shimmer gently, and scatter away from the pointer. Reduced-motion visitors get the settled picture.
export default function ParticlePortrait({ src, alt, className = '' }: ParticlePortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let particles: P[] = []
    let raf = 0
    let visible = true
    let w = 0, h = 0, dpr = 1
    const pointer = { x: -9999, y: -9999 }
    let rgb = '99,102,241'

    const readColors = () => {
      const v = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim()
      const m = v.match(/([\d.]+)[\s,]+([\d.]+)%[\s,]+([\d.]+)%/)
      if (m) {
        const [hh, ss, ll] = [parseFloat(m[1]), parseFloat(m[2]) / 100, parseFloat(m[3]) / 100]
        const a = ss * Math.min(ll, 1 - ll)
        const f = (n: number) => {
          const k = (n + hh / 30) % 12
          return Math.round(255 * (ll - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
        }
        rgb = `${f(0)},${f(8)},${f(4)}`
      }
    }

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width; h = r.height
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const build = (img: HTMLImageElement) => {
      const cols = 110
      const rows = Math.round(cols * (img.naturalHeight / img.naturalWidth))
      const off = document.createElement('canvas')
      off.width = cols; off.height = rows
      const o = off.getContext('2d', { willReadFrequently: true })!
      o.drawImage(img, 0, 0, cols, rows)
      const data = o.getImageData(0, 0, cols, rows).data
      const list: P[] = []
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
          const dark = 1 - lum / 255
          if (dark < 0.22 || Math.random() > 0.35 + dark) continue
          const hx = ((x + 0.5) / cols) * w
          const hy = ((y + 0.5) / rows) * h
          list.push({
            hx, hy,
            x: reduced ? hx : Math.random() * w,
            y: reduced ? hy : Math.random() * h,
            vx: 0, vy: 0,
            s: 0.7 + dark * 1.3,
            c: Math.random() < 0.18 ? 1 : 0, // a few accent-coloured sparks
          })
        }
      }
      particles = list
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const p of particles) {
        ctx.fillStyle = p.c ? 'rgba(168,85,247,0.95)' : `rgba(${rgb},0.9)`
        ctx.fillRect(p.x, p.y, p.s, p.s)
      }
    }

    const step = (t: number) => {
      if (visible) {
        const R = 55
        for (const p of particles) {
          // spring home, plus a slow shimmer so the portrait feels alive
          const tx = p.hx + Math.sin(t / 900 + p.hy * 0.05) * 0.6
          const ty = p.hy + Math.cos(t / 1100 + p.hx * 0.05) * 0.6
          p.vx += (tx - p.x) * 0.035
          p.vy += (ty - p.y) * 0.035
          const dx = p.x - pointer.x, dy = p.y - pointer.y
          const d2 = dx * dx + dy * dy
          if (d2 < R * R) {
            const d = Math.sqrt(d2) || 1
            const f = (1 - d / R) * 4
            p.vx += (dx / d) * f; p.vy += (dy / d) * f
          }
          p.vx *= 0.88; p.vy *= 0.88
          p.x += p.vx; p.y += p.vy
        }
        draw()
      }
      raf = requestAnimationFrame(step)
    }

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top
    }
    const onLeave = () => { pointer.x = pointer.y = -9999 }

    const img = new Image()
    img.onload = () => {
      readColors()
      resize()
      build(img)
      if (reduced) draw()
      else raf = requestAnimationFrame(step)
    }
    img.src = src

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas)
    const onResize = () => { if (!particles.length) return; resize(); build(img); if (reduced) draw() }
    window.addEventListener('resize', onResize)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    // Re-read colours when the theme changes (class/style on <html>).
    const mo = new MutationObserver(readColors)
    mo.observe(document.documentElement, { attributes: true })

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect(); mo.disconnect()
      window.removeEventListener('resize', onResize)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [src])

  return <canvas ref={canvasRef} role="img" aria-label={alt} className={className} />
}
