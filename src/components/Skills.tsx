import { useMemo, useState } from 'react'
import type { ProjectsData, SkillsData } from '../types'
import RevealText from './RevealText'
import Reveal from './Reveal'
import { useInView } from '../hooks/useInView'

interface SkillsProps {
  skills: SkillsData
  projects: ProjectsData
}

// Colour (an hsl variable name) and short label for each category, matched by name.
const CATEGORY_STYLE: { match: string; label: string; color: string }[] = [
  { match: 'Backend', label: 'Backend', color: '--primary' },
  { match: 'Frameworks', label: 'Frameworks', color: '--pink' },
  { match: 'Data', label: 'Data', color: '--aqua' },
  { match: 'Cloud', label: 'Cloud', color: '--blue' },
  { match: 'Security', label: 'Security', color: '--sun' },
  { match: 'AI', label: 'AI & LLMs', color: '--secondary' },
  { match: 'Frontend', label: 'Frontend', color: '--lime' },
  { match: 'Leadership', label: 'Delivery', color: '--text-secondary' },
]
const styleFor = (name: string) => CATEGORY_STYLE.find(c => name.includes(c.match)) ?? CATEGORY_STYLE[0]

// Skills whose project tech lists use different words.
const ALIASES: Record<string, string[]> = {
  python: ['django', 'fastapi', 'celery', 'langchain', 'opencv'],
  sql: ['postgresql', 'mysql', 'postgis'],
  'rest api design': ['django', 'fastapi', 'gin', 'drf'],
  'jwt': ['jwt', 'oauth2', 'totp'],
}

const hash = (text: string) => [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)
const unit = (text: string) => (hash(text) % 1000) / 1000 // a stable 0..1 value per string

const shortLabel = (name: string) => {
  const base = name.replace(/\s*\(.*?\)\s*/g, ' ').trim()
  return base.length > 15 ? `${base.slice(0, 14)}…` : base
}

const shortTitle = (title: string) => title.split(/\s[—-]\s/)[0]

// Layout: eight clusters around a core star, in a 1200 x 780 canvas.
const W = 1200
const H = 780
const CELLS: [number, number][] = [
  [200, 130], [600, 118], [1000, 130],
  [1008, 392],
  [1000, 650], [600, 662], [200, 650],
  [192, 392],
]
const CORE: [number, number] = [600, 390]

interface Star {
  id: string
  name: string
  short: string
  level: number
  years: number
  x: number
  y: number
  r: number
  anchor: 'start' | 'end'
  dy: number
  fs: number
  score: number
  category: string
  color: string
  label: string
  projects: string[]
}
interface Cluster {
  id: string
  label: string
  color: string
  x: number
  y: number
  stars: Star[]
}

// Nudge star labels up or down until none overlap each other or a cluster's name.
function resolveLabelOverlaps(clusters: Cluster[]) {
  const CHAR = 7.3
  const HEIGHT = 16
  const stars = clusters.flatMap(c => c.stars)
  const box = (s: Star) => {
    const w = s.short.length * CHAR * (s.fs / 13)
    const off = s.r + 8
    const x0 = s.anchor === 'start' ? s.x + off : s.x - off - w
    const cy = s.y + s.dy
    return { x0, x1: x0 + w, y0: cy - HEIGHT / 2, y1: cy + HEIGHT / 2 }
  }
  const hubs = clusters.map(c => {
    const w = c.label.length * 9.6
    return { x0: c.x - w / 2, x1: c.x + w / 2, y0: c.y + 27 - 12, y1: c.y + 27 + 4 }
  })
  for (let pass = 0; pass < 60; pass++) {
    let moved = false
    for (let i = 0; i < stars.length; i++) {
      const a = box(stars[i])
      for (let j = i + 1; j < stars.length; j++) {
        const b = box(stars[j])
        if (a.x0 < b.x1 + 3 && b.x0 < a.x1 + 3 && a.y0 < b.y1 && b.y0 < a.y1) {
          const push = Math.min(a.y1 - b.y0, b.y1 - a.y0) / 2 + 0.5
          const dir = stars[i].y + stars[i].dy <= stars[j].y + stars[j].dy ? -1 : 1
          stars[i].dy = Math.max(-16, Math.min(16, stars[i].dy + dir * push))
          stars[j].dy = Math.max(-16, Math.min(16, stars[j].dy - dir * push))
          moved = true
        }
      }
      for (const h of hubs) {
        if (a.x0 < h.x1 && h.x0 < a.x1 && a.y0 < h.y1 && h.y0 < a.y1) {
          stars[i].dy += a.y0 + HEIGHT / 2 < h.y0 ? -2 : 2
          moved = true
        }
      }
    }
    if (!moved) break
  }
}

// A deterministic scatter of tiny background stars.
const BACKGROUND_STARS = Array.from({ length: 90 }, (_, i) => ({
  x: unit(`bx${i}`) * 1200,
  y: unit(`by${i}`) * 780,
  r: 0.6 + unit(`br${i}`) * 1.1,
  delay: -unit(`bd${i}`) * 6,
}))

export default function Skills({ skills, projects }: SkillsProps) {
  const [hovered, setHovered] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [hoveredCluster, setHoveredCluster] = useState<string | null>(null)
  const [pinnedCluster, setPinnedCluster] = useState<string | null>(null)
  const { ref: mapRef, inView: entered } = useInView<HTMLDivElement>({ threshold: 0.2 })
  const reducedMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  const allProjects = useMemo(() => [...projects.projects, ...(projects.aiProjects ?? [])], [projects])

  const clusters = useMemo<Cluster[]>(() => {
    const projectsFor = (skillName: string) => {
      const tokens = skillName
        .replace(/\(.*?\)/g, '')
        .split(/[&/,]| and /)
        .map(t => t.trim().toLowerCase())
        .filter(t => t.length > 1)
      const wanted = new Set([...tokens, ...(ALIASES[skillName.toLowerCase()] ?? []), ...tokens.flatMap(t => ALIASES[t] ?? [])])
      return allProjects
        .filter(p =>
          p.technologies.some(t => {
            const n = t.name.toLowerCase()
            return [...wanted].some(w => n === w || n.startsWith(`${w} `))
          })
        )
        .map(p => shortTitle(p.title))
    }

    const result: Cluster[] = skills.categories.map((cat, ci) => {
      const { label, color } = styleFor(cat.name)
      const [hx0, hy0] = CELLS[ci % CELLS.length]
      const hx = hx0 + (unit(`${cat.name}x`) - 0.5) * 30
      const hy = hy0 + (unit(`${cat.name}y`) - 0.5) * 30
      const n = cat.skills.length
      const start = unit(cat.name) * Math.PI * 2
      const stars = cat.skills.map((s, i) => {
        const angle = start + (i / n) * Math.PI * 2 + (unit(s.name) - 0.5) * 0.3
        const radius = 62 + unit(`${s.name}r`) * 34
        const score = Math.min(1, (s.level / 100) * 0.7 + (Math.min(s.years, 6) / 6) * 0.3)
        return {
          id: `${cat.name}:${s.name}`,
          name: s.name,
          short: shortLabel(s.name),
          level: s.level,
          years: s.years,
          x: hx + Math.cos(angle) * radius,
          y: hy + Math.sin(angle) * radius,
          r: 3.4 + score * 4.2,
          anchor: Math.cos(angle) >= -0.1 ? ('start' as const) : ('end' as const),
          dy: 0,
          fs: 12 + score * 3.6,
          score,
          category: cat.name,
          color,
          label,
          projects: projectsFor(s.name),
          angle,
        }
      })
      stars.sort((a, b) => a.angle - b.angle)
      return { id: cat.name, label, color, x: hx, y: hy, stars }
    })
    resolveLabelOverlaps(result)
    return result
  }, [skills, allProjects])

  const activeId = hovered ?? selected
  const active = clusters.flatMap(c => c.stars).find(s => s.id === activeId) ?? null
  const activeCluster = clusters.find(c => c.id === (active?.category ?? hoveredCluster ?? pinnedCluster)) ?? null
  const dimOthers = activeCluster !== null

  // The soft spotlight follows the pointer without re-rendering.
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  // Where the floating card sits: above the star, or below it near the top edge.
  const tipLeft = active ? Math.min(82, Math.max(18, (active.x / W) * 100)) : 0
  const tipAbove = active ? active.y / H > 0.3 : true

  return (
    <section id="skills" className="py-20 md:py-28 bg-background/85 section-glow [--glow:var(--aqua)] [--glow2:var(--primary)] [--glow-x:100%] [--glow-y:0%]">
      <div className="section-container">
        <div className="max-w-6xl mx-auto">
          <Reveal className="mb-10">
            <div className="section-eyebrow">
              <RevealText text="Skill constellation" />
            </div>
            <RevealText as="h2" text="Tools I reach for" className="section-title mb-4" />
            <p className="text-lg text-text-secondary max-w-3xl leading-relaxed">
              Python and Go backends, cloud, security and production AI. The bigger the star, the stronger the skill.
            </p>
          </Reveal>

          {/* The map (tablet and up) */}
          <Reveal className="hidden sm:block">
            <div
              ref={mapRef}
              onMouseMove={onMove}
              className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-b from-surface/80 to-background/60"
              style={{ ['--mx' as string]: '50%', ['--my' as string]: '50%' }}
            >
              {/* cursor spotlight */}
              <div
                className="pointer-events-none absolute inset-0 z-0"
                style={{ background: 'radial-gradient(22rem 22rem at var(--mx) var(--my), hsl(var(--primary) / 0.12), transparent 70%)' }}
                aria-hidden="true"
              />

              <div className="relative mx-auto w-full" style={{ aspectRatio: `${W} / ${H}`, maxWidth: 'calc(max(28rem, 100svh - 11rem) * 1.538)' }}>
                <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" role="group" aria-label="Skills grouped into constellations">
                  <defs>
                    {clusters.map((c, i) => (
                      <radialGradient key={c.id} id={`nebula-${i}`}>
                        <stop offset="0%" stopColor={`hsl(var(${c.color}))`} stopOpacity="0.34" />
                        <stop offset="55%" stopColor={`hsl(var(${c.color}))`} stopOpacity="0.1" />
                        <stop offset="100%" stopColor={`hsl(var(${c.color}))`} stopOpacity="0" />
                      </radialGradient>
                    ))}
                  </defs>

                  {/* background stars */}
                  <g aria-hidden="true">
                    {BACKGROUND_STARS.map((b, i) => (
                      <circle key={i} cx={b.x} cy={b.y} r={b.r} fill="hsl(var(--text-primary))" className="twinkle" style={{ animationDelay: `${b.delay}s` }} />
                    ))}
                  </g>

                  {/* a coloured nebula behind every group */}
                  <g aria-hidden="true">
                    {clusters.map((c, i) => {
                      const lit = !dimOthers || activeCluster?.id === c.id
                      return (
                        <g key={c.id} style={{ opacity: lit ? 1 : 0.25, transition: 'opacity 400ms' }}>
                          <circle cx={c.x} cy={c.y} r="185" fill={`url(#nebula-${i})`} />
                          <circle cx={c.x + 70} cy={c.y - 40} r="110" fill={`url(#nebula-${i})`} opacity="0.7" />
                        </g>
                      )
                    })}
                  </g>

                  {/* shooting stars */}
                  {!reducedMotion && (
                    <g aria-hidden="true">
                      <line x1="120" y1="60" x2="190" y2="92" stroke="hsl(var(--text-primary))" strokeWidth="1.6" strokeLinecap="round" className="shoot" style={{ animationDelay: '1s' }} />
                      <line x1="800" y1="300" x2="870" y2="332" stroke="hsl(var(--pink))" strokeWidth="1.6" strokeLinecap="round" className="shoot" style={{ animationDelay: '6.5s' }} />
                    </g>
                  )}

                  {/* links between constellations and to the core */}
                  {clusters.map((c, i) => {
                    const next = clusters[(i + 1) % clusters.length]
                    return (
                      <g key={`link-${c.id}`} stroke="hsl(var(--text-secondary))" strokeWidth="1" strokeDasharray="3 7" fill="none" opacity="0.3">
                        <line x1={c.x} y1={c.y} x2={next.x} y2={next.y} />
                        <line x1={c.x} y1={c.y} x2={CORE[0]} y2={CORE[1]} opacity="0.5" />
                      </g>
                    )
                  })}

                  {/* the core star */}
                  <g>
                    <g style={{ transformOrigin: `${CORE[0]}px ${CORE[1]}px` }} className="spin-slow">
                      <circle cx={CORE[0]} cy={CORE[1]} r="42" fill="none" stroke="hsl(var(--primary))" strokeOpacity="0.55" strokeDasharray="6 10" />
                    </g>
                    <circle cx={CORE[0]} cy={CORE[1]} r="30" fill="hsl(var(--background))" stroke="hsl(var(--pink))" strokeOpacity="0.8" style={{ filter: 'drop-shadow(0 0 12px hsl(var(--pink) / 0.7))' }} />
                    <text x={CORE[0]} y={CORE[1] + 6} textAnchor="middle" fontSize="18" fontWeight="700" className="font-display" fill="hsl(var(--text-primary))">
                      FK
                    </text>
                  </g>

                  {clusters.map(c => {
                    const lit = !dimOthers || activeCluster?.id === c.id
                    const col = `hsl(var(${c.color}))`
                    const ci = clusters.indexOf(c)
                    return (
                      <g key={c.id} style={{ opacity: lit ? 1 : 0.2, transition: 'opacity 300ms' }}>
                        {c.stars.map(s => (
                          <line key={`sp-${s.id}`} x1={c.x} y1={c.y} x2={s.x} y2={s.y} stroke={col} strokeOpacity="0.14" />
                        ))}
                        <polyline
                          points={c.stars.map(s => `${s.x},${s.y}`).join(' ')}
                          pathLength="1"
                          fill="none"
                          stroke={col}
                          strokeOpacity={activeCluster?.id === c.id ? 0.9 : 0.5}
                          strokeWidth="1.4"
                          strokeDasharray="1"
                          strokeDashoffset={entered || reducedMotion ? 0 : 1}
                          style={{ transition: `stroke-dashoffset 1.6s ease-out ${ci * 0.15}s, stroke-opacity 300ms` }}
                        />
                        {!reducedMotion && entered && c.stars.length > 1 && (
                          <circle r="3" fill={col} style={{ filter: `drop-shadow(0 0 6px ${col})` }}>
                            <animateMotion
                              dur={`${6 + unit(c.id) * 4}s`}
                              begin={`${unit(`${c.id}p`) * 3}s`}
                              repeatCount="indefinite"
                              path={`M${c.stars.map(s => `${s.x},${s.y}`).join(' L')}`}
                            />
                          </circle>
                        )}

                        {/* the group's hub: hover (or tap) to light up the whole group */}
                        <g
                          tabIndex={0}
                          role="button"
                          aria-label={`${c.label}, ${c.stars.length} tools`}
                          aria-pressed={pinnedCluster === c.id}
                          className="cursor-pointer outline-none"
                          onMouseEnter={() => setHoveredCluster(c.id)}
                          onMouseLeave={() => setHoveredCluster(null)}
                          onFocus={() => setHoveredCluster(c.id)}
                          onBlur={() => setHoveredCluster(null)}
                          onClick={() => setPinnedCluster(pinnedCluster === c.id ? null : c.id)}
                        >
                          <circle cx={c.x} cy={c.y} r="30" fill="transparent" />
                          <circle cx={c.x} cy={c.y} r="11" fill={col} fillOpacity="0.22" stroke={col} strokeWidth="1.6" style={{ filter: `drop-shadow(0 0 8px ${col})` }} />
                          <circle cx={c.x} cy={c.y} r="4" fill={col} />
                          <text x={c.x} y={c.y + 30} textAnchor="middle" fontSize="13" letterSpacing="3" className="font-mono" fill={col} fontWeight="700">
                            {c.label.toUpperCase()}
                          </text>
                        </g>

                        {c.stars.map((s, i) => {
                          const on = active?.id === s.id
                          return (
                            <g key={s.id} style={{ opacity: entered || reducedMotion ? 1 : 0, transition: `opacity 0.7s ease-out ${0.4 + ci * 0.12 + i * 0.07}s` }}>
                              <g
                                tabIndex={0}
                                role="button"
                                aria-label={`${s.name}, ${s.years}+ years, ${s.level} percent`}
                                aria-pressed={selected === s.id}
                                className="star cursor-pointer outline-none"
                                style={{ ['--drift-delay' as string]: `${-(i * 0.9 + unit(s.id) * 4)}s` }}
                                onMouseEnter={() => setHovered(s.id)}
                                onMouseLeave={() => setHovered(null)}
                                onFocus={() => setHovered(s.id)}
                                onBlur={() => setHovered(null)}
                                onClick={() => setSelected(selected === s.id ? null : s.id)}
                              >
                                <circle cx={s.x} cy={s.y} r={s.r + 14} fill="transparent" />
                                <circle cx={s.x} cy={s.y} r={s.r * (on ? 4 : 2.8)} fill={col} fillOpacity={on ? 0.3 : 0.14} style={{ transition: 'all 250ms' }} />
                                {/* the strongest skills get a sparkle */}
                                {s.score > 0.72 && (
                                  <g stroke={col} strokeWidth="1.2" strokeLinecap="round" opacity="0.85" className="twinkle" style={{ animationDelay: `${-unit(s.id) * 5}s` }}>
                                    <line x1={s.x - s.r * 3.4} y1={s.y} x2={s.x + s.r * 3.4} y2={s.y} />
                                    <line x1={s.x} y1={s.y - s.r * 3.4} x2={s.x} y2={s.y + s.r * 3.4} />
                                  </g>
                                )}
                                <circle cx={s.x} cy={s.y} r={s.r * (on ? 1.3 : 1)} fill={col} style={{ filter: `drop-shadow(0 0 ${on ? 10 : 6}px ${col})`, transition: 'all 250ms' }} />
                                <text
                                  x={s.x + (s.anchor === 'start' ? 1 : -1) * (s.r + 9)}
                                  y={s.y + 4 + s.dy}
                                  textAnchor={s.anchor}
                                  fontSize={s.fs}
                                  fontWeight={on ? 700 : 500}
                                  className="font-display"
                                  fill={on ? col : 'hsl(var(--text-primary))'}
                                  fillOpacity={on ? 1 : 0.5 + s.score * 0.5}
                                  style={{ transition: 'fill 250ms' }}
                                >
                                  {s.short}
                                </text>
                              </g>
                            </g>
                          )
                        })}
                      </g>
                    )
                  })}
                </svg>

                {/* floating card next to the hovered star */}
                {active && (
                  <div
                    className="pointer-events-none absolute z-10 w-64 -translate-x-1/2 rounded-2xl border bg-background/90 p-3.5 shadow-glow-lg backdrop-blur-xl"
                    style={{
                      left: `${tipLeft}%`,
                      top: `${(active.y / H) * 100}%`,
                      transform: `translate(-50%, ${tipAbove ? 'calc(-100% - 22px)' : '22px'})`,
                      borderColor: `hsl(var(${active.color}) / 0.6)`,
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: `hsl(var(${active.color}))`, boxShadow: `0 0 10px hsl(var(${active.color}))` }} />
                      <span className="truncate font-display text-sm font-semibold text-text-primary">{active.name}</span>
                      <span className="ml-auto shrink-0 font-mono text-[11px] text-text-secondary">{active.years}+ yrs</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-text-primary/10">
                      <div className="h-full rounded-full" style={{ width: `${active.level}%`, backgroundImage: `linear-gradient(90deg, hsl(var(${active.color}) / 0.5), hsl(var(${active.color})))` }} />
                    </div>
                    {active.projects.length > 0 && (
                      <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                        <span className="font-mono uppercase tracking-wider text-text-primary/70">Used in </span>
                        {active.projects.slice(0, 3).join(' · ')}
                        {active.projects.length > 3 && ` · +${active.projects.length - 3}`}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Reveal>

          {/* Phones: the same skills, grouped */}
          <div className="space-y-5 sm:hidden">
            {clusters.map(c => (
              <Reveal key={c.id}>
                <div className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-widest" style={{ color: `hsl(var(${c.color}))` }}>
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: `hsl(var(${c.color}))`, boxShadow: `0 0 10px hsl(var(${c.color}))` }} />
                  {c.label}
                </div>
                <div className="flex flex-wrap gap-2">
                  {c.stars.map(s => (
                    <span key={s.id} className="rounded-full border px-3 py-1 text-sm text-text-primary" style={{ borderColor: `hsl(var(${c.color}) / 0.45)`, backgroundColor: `hsl(var(${c.color}) / 0.08)` }}>
                      {s.name.replace(/\s*\(.*?\)/, '')} <span className="font-mono text-[11px] text-text-secondary">{s.years}+y</span>
                    </span>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>

          {/* Technical Notes */}
          <Reveal className="mt-20 p-8 bg-gradient-to-br from-surface to-surface/60 rounded-2xl border border-border/60 shadow-soft">
            <RevealText as="h3" text="Technical Philosophy" className="text-lg font-display font-semibold text-text-primary mb-4" />
            <div className="grid md:grid-cols-2 gap-6 text-sm">
              <div>
                <div className="font-mono text-xs uppercase tracking-wider text-secondary mb-2">
                  <RevealText text="Architecture Principles" />
                </div>
                <p className="text-text-secondary leading-relaxed">
                  Prefer simple, maintainable backend designs first, then introduce asynchronous processing,
                  event-driven flows, and service boundaries where they clearly improve reliability or scale.
                </p>
              </div>
              <div>
                <div className="font-mono text-xs uppercase tracking-wider text-secondary mb-2">
                  <RevealText text="Performance Focus" />
                </div>
                <p className="text-text-secondary leading-relaxed">
                  Focus on query optimization, background jobs, cache-aware design,
                  and production visibility so backend systems stay understandable under load.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
