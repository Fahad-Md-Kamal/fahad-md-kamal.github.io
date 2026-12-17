import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Reveal from './Reveal'
import RevealText from './RevealText'
import howData from '../data/howIWork.json'

// Each step gets its own colour pair (hsl variable names) for its top edge and number.
const ACCENTS: Record<string, [string, string]> = {
  coral: ['--primary', '--pink'],
  aqua: ['--aqua', '--blue'],
  violet: ['--secondary', '--pink'],
  sun: ['--sun', '--lime'],
}

// The customer-facing side of the work: how I find the problem, propose, ship and hand over.
export default function HowIWork() {
  return (
    <section id="how-i-work" className="py-16 md:py-24 bg-background/85 section-glow [--glow:var(--aqua)] [--glow2:var(--primary)] [--glow-x:0%] [--glow-y:50%]">
      <div className="section-container">
        <div className="max-w-6xl mx-auto">
          <Reveal className="mb-10 md:mb-14">
            <div className="section-eyebrow"><RevealText text="Customer-facing delivery" /></div>
            <RevealText as="h2" text="How I work with the people who use the software" className="section-title mb-3" />
            <p className="text-lg text-text-secondary max-w-2xl leading-relaxed">{howData.intro}</p>
          </Reveal>

          <ol className="grid sm:grid-cols-2 gap-5 md:gap-6">
            {howData.steps.map((step, i) => {
              const [from, to] = ACCENTS[step.accent] ?? ACCENTS.coral
              return (
                <Reveal as="li" key={step.id} delay={i * 100} className="h-full list-none">
                  <Card
                    className="card-hover card-accent h-full"
                    style={{ ['--from' as string]: `var(${from})`, ['--to' as string]: `var(${to})` }}
                  >
                    <CardContent className="p-5 sm:p-6 flex h-full flex-col">
                      <div className="flex items-baseline gap-3">
                        <span
                          className="font-display text-4xl font-bold leading-none"
                          style={{
                            backgroundImage: `linear-gradient(110deg, hsl(var(${from})), hsl(var(${to})))`,
                            WebkitBackgroundClip: 'text',
                            backgroundClip: 'text',
                            color: 'transparent',
                          }}
                          aria-hidden="true"
                        >
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <h3 className="text-xl font-display font-semibold text-text-primary">{step.title}</h3>
                      </div>
                      <p className="mt-2 mb-4 text-sm text-text-secondary">{step.summary}</p>

                      <ul className="space-y-3 text-sm leading-relaxed">
                        {step.evidence.map(item => (
                          <li key={item.text} className="flex gap-2.5">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: `hsl(var(${from}))` }} aria-hidden="true" />
                            <span className="text-text-secondary">
                              {item.text}
                              {'where' in item && item.where && (
                                <Badge variant="outline" className="ml-2 align-middle font-mono text-[10px] border-[hsl(var(--from)/0.45)]">{item.where}</Badge>
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </Reveal>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
