import { useEffect, useRef } from 'react'

interface ParticlePortraitProps {
  alt: string
  className?: string
}

interface PortraitData { aspect: number; x: number[]; y: number[]; s: number[] }
interface P { x: number; y: number; hx: number; hy: number; hx0: number; hy0: number; vx: number; vy: number; s: number; a: number; accent: boolean }

// The portrait is drawn only from particles: a precomputed cloud of points that traces the
// structure of the face (hairline, brows, eyes, nose, beard, collar). There is no photo on the
// page. The particles swarm in, settle, shimmer, and scatter away from the pointer.
export default function ParticlePortrait({ alt, className = '' }: ParticlePortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let particles: P[] = []
    let raf = 0
    let w = 0, h = 0
    let visible = true
    let cancelled = false
    const pointer = { x: -9999, y: -9999 }
    let main = '45,230,200'
    let accent = '255,92,46'

    const hslToRgb = (v: string) => {
      const m = v.trim().match(/([\d.]+)[\s,]+([\d.]+)%[\s,]+([\d.]+)%/)
      if (!m) return null
      const [hh, ss, ll] = [parseFloat(m[1]), parseFloat(m[2]) / 100, parseFloat(m[3]) / 100]
      const a = ss * Math.min(ll, 1 - ll)
      const f = (n: number) => {
        const k = (n + hh / 30) % 12
        return Math.round(255 * (ll - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
      }
      return `${f(0)},${f(8)},${f(4)}`
    }
    const readColors = () => {
      const style = getComputedStyle(document.documentElement)
      main = hslToRgb(style.getPropertyValue('--aqua')) ?? main
      accent = hslToRgb(style.getPropertyValue('--primary')) ?? accent
    }

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width; h = r.height
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      for (const p of particles) { p.hx = p.hx0 * w; p.hy = p.hy0 * h }
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      const unit = Math.max(0.8, w / 380)
      for (const p of particles) {
        const size = (0.75 + p.s * 0.4) * unit
        ctx.fillStyle = `rgba(${p.accent ? accent : main},${p.a})`
        ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size)
      }
    }

    const step = (t: number) => {
      raf = requestAnimationFrame(step)
      if (!visible || document.hidden) return
      const R = Math.max(44, w * 0.16)
      for (const p of particles) {
        const tx = p.hx + Math.sin(t / 1100 + p.hy * 0.04) * 0.7
        const ty = p.hy + Math.cos(t / 1300 + p.hx * 0.04) * 0.7
        p.vx += (tx - p.x) * 0.03
        p.vy += (ty - p.y) * 0.03
        const dx = p.x - pointer.x, dy = p.y - pointer.y
        const d2 = dx * dx + dy * dy
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1
          const f = (1 - d / R) * 4.5
          p.vx += (dx / d) * f; p.vy += (dy / d) * f
        }
        p.vx *= 0.87; p.vy *= 0.87
        p.x += p.vx; p.y += p.vy
      }
      draw()
    }

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top
    }
    const onLeave = () => { pointer.x = pointer.y = -9999 }

    import('../data/portrait.json').then(mod => {
      if (cancelled) return
      const data = mod.default as PortraitData
      readColors()
      const r = canvas.getBoundingClientRect()
      w = r.width; h = r.height
      particles = data.x.map((x, i) => {
        const hx0 = x / 1000, hy0 = data.y[i] / 1000
        return {
          hx0, hy0, hx: hx0 * w, hy: hy0 * h,
          x: reduced ? hx0 * w : Math.random() * w, y: reduced ? hy0 * h : Math.random() * h,
          vx: 0, vy: 0, s: data.s[i],
          a: 0.5 + data.s[i] * 0.15,
          accent: Math.random() < 0.08,
        }
      }) as P[]
      resize()
      if (reduced) draw()
      else raf = requestAnimationFrame(step)
    })

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas)
    const onResize = () => { if (particles.length) { resize(); if (reduced) draw() } }
    window.addEventListener('resize', onResize)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    const mo = new MutationObserver(() => { readColors(); if (reduced) draw() })
    mo.observe(document.documentElement, { attributes: true })

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      io.disconnect(); mo.disconnect()
      window.removeEventListener('resize', onResize)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={canvasRef} role="img" aria-label={alt} className={className} />
}
