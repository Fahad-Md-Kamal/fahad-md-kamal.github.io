import { useEffect, useState } from 'react'
import type React from 'react'
import { useInView } from '../hooks/useInView'

interface CountUpProps {
  value: string // e.g. "6+", "99.9%", "5M+", "3K+"
  duration?: number
  className?: string
  style?: React.CSSProperties
}

// Counts the leading number of `value` up from zero once it scrolls into view,
// keeping any prefix/suffix ("+", "%", "M+"). Non-numeric values render as-is.
export default function CountUp({ value, duration = 1400, className, style }: CountUpProps) {
  const { ref, inView } = useInView<HTMLSpanElement>()
  const match = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/)
  const [shown, setShown] = useState(match ? 0 : null as number | null)

  useEffect(() => {
    if (!match || !inView) return
    const target = parseFloat(match[2])
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(target)
      return
    }
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1)
      setShown(target * (1 - Math.pow(1 - t, 3)))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, value])

  if (!match) return <span className={className} style={style}>{value}</span>
  const decimals = match[2].includes('.') ? match[2].split('.')[1].length : 0
  return (
    <span ref={ref} className={className} style={style}>
      {match[1]}{(shown ?? 0).toFixed(decimals)}{match[3]}
    </span>
  )
}
