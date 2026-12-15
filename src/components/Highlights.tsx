import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Reveal from './Reveal'
import RevealText from './RevealText'
import CountUp from './CountUp'
import highlightsData from '../data/highlights.json'

// The three strongest pieces of work, each told as problem → what I built → result.
export default function Highlights() {
  const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <section id="highlights" className="py-16 md:py-24 bg-surface/90 section-glow [--glow-x:50%] [--glow-y:0%]">
      <div className="section-container">
        <div className="max-w-6xl mx-auto">
          <Reveal className="mb-10 md:mb-14">
            <div className="section-eyebrow"><RevealText text="Selected work" /></div>
            <RevealText as="h2" text="Three things I'm proud of" className="section-title mb-3" />
            <p className="text-lg text-text-secondary max-w-2xl leading-relaxed">
              The short version: the problem, what I built, and what changed.
            </p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-5 md:gap-6">
            {highlightsData.highlights.map((h, i) => (
              <Reveal key={h.id} delay={i * 120} className="h-full">
                <Card className="card-hover h-full flex flex-col">
                  <CardContent className="p-5 sm:p-6 flex flex-col h-full">
                    <CountUp value={h.metric} className="text-4xl sm:text-5xl font-display font-bold gradient-text leading-none" />
                    <div className="text-sm text-text-secondary mt-2 mb-5">{h.metricLabel}</div>

                    <h3 className="text-lg font-display font-semibold text-text-primary mb-1">{h.title}</h3>
                    <div className="text-xs font-mono text-text-secondary/80 mb-4">{h.company}</div>

                    <dl className="space-y-3 text-sm leading-relaxed flex-1">
                      <div>
                        <dt className="font-mono text-[11px] uppercase tracking-widest text-primary/90 mb-0.5">Problem</dt>
                        <dd className="text-text-secondary">{h.problem}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[11px] uppercase tracking-widest text-primary/90 mb-0.5">What I built</dt>
                        <dd className="text-text-secondary">{h.built}</dd>
                      </div>
                    </dl>

                    <div className="flex flex-wrap gap-1.5 mt-5">
                      {h.tech.map(t => (
                        <Badge key={t} variant="outline" className="font-mono text-xs">{t}</Badge>
                      ))}
                    </div>
                    <button
                      onClick={() => goTo('projects')}
                      className="mt-5 self-start text-sm text-primary hover:underline underline-offset-4"
                    >
                      See all projects →
                    </button>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
