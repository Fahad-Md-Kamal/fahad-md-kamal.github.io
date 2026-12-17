import type { Profile } from '../types'
import { Button } from '@/components/ui/button'
import { IconGithub, IconLinkedin, IconMail, IconWhatsapp, IconMapPin, IconArrowDown } from '@/components/icons'
import { whatsappLink, whatsappGreeting } from '@/lib/whatsapp'
import RevealText from './RevealText'
import CountUp from './CountUp'
import ParticlePortrait from './ParticlePortrait'

interface HeroProps {
  profile: Profile
  projectCount: number
}

export default function Hero({ profile }: HeroProps) {
  const years = profile.career?.startDate
    ? Math.floor((Date.now() - new Date(profile.career.startDate).getTime()) / (1000 * 60 * 60 * 24 * 365.25))
    : 6

  // Every number says where it comes from.
  const proof = [
    { value: `${years}+`, label: 'years building production backends', color: '--primary' },
    { value: '3K+', label: 'daily users on the Mevrik platform', color: '--aqua' },
    { value: '99.9%', label: 'availability on that platform', color: '--pink' },
    { value: '5 days', label: 'to ship a business-critical email service (3-week plan)', color: '--sun' },
  ]

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <section id="hero" className="relative min-h-screen flex items-center overflow-hidden bg-background pt-24 pb-12 px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 left-1/4 w-[32rem] h-[32rem] rounded-full bg-primary/20 blur-[120px] animate-float-slow" />
        <div className="absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-secondary/25 blur-[120px] animate-float-slower" />
        <div className="absolute -bottom-24 left-1/2 w-[26rem] h-[26rem] rounded-full bg-aqua/15 blur-[120px] animate-float-slow" />
      </div>

      <div className="section-container relative w-full">
        <div className="max-w-5xl mx-auto grid md:grid-cols-[1fr_auto] gap-8 md:gap-14 items-center">
          <div className="order-2 md:order-1 text-center md:text-left">
            {profile.availability.status === 'open' && (
              <div className="inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-3.5 py-1.5 text-xs sm:text-sm text-green-400 mb-5 animate-fade-in">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Open to full-time and forward-deployed engineering roles
              </div>
            )}

            <p className="font-mono text-sm text-aqua mb-3 animate-fade-in">Hi, I'm {profile.name}.</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold leading-[1.08] tracking-tight mb-5 animate-fade-in" style={{ animationDelay: '0.1s' }}>
              Full-stack engineer who works with the people who use the software, then <span className="gradient-text">designs, builds and ships it</span> end to end.
            </h1>
            {profile.slogan && (
              <p className="text-lg sm:text-xl font-display font-medium text-text-primary/90 mb-3 animate-fade-in" style={{ animationDelay: '0.15s' }}>
                “{profile.slogan}”
              </p>
            )}
            <p className="text-base sm:text-lg text-text-secondary leading-relaxed max-w-xl mx-auto md:mx-0 mb-7 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              Python, Go and Rust backends, React frontends and the AWS infrastructure that runs them. I talk directly to customers and stakeholders, demo early and iterate until it is used, across healthcare, SaaS and data platforms.
            </p>

            <ul className="mb-7 flex flex-wrap justify-center gap-2 md:justify-start animate-fade-in" style={{ animationDelay: '0.25s' }} aria-label="What I do">
              {[
                { label: 'Customer discovery', color: '--primary' },
                { label: 'Full-stack build', color: '--lime' },
                { label: 'Demo & iterate', color: '--secondary' },
                { label: 'AWS & DevOps', color: '--aqua' },
                { label: 'AI / RAG', color: '--pink' },
                { label: 'Mentoring', color: '--sun' },
              ].map(({ label, color }) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs text-text-primary"
                  style={{ borderColor: `hsl(var(${color}) / 0.45)`, backgroundColor: `hsl(var(${color}) / 0.1)` }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: `hsl(var(${color}))` }} />
                  {label}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3 justify-center md:justify-start mb-6 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <Button
                asChild
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                size="lg"
                className="w-full sm:w-auto"
              >
                <span className="flex items-center justify-center gap-2">
                  Download resume
                  <IconArrowDown className="w-4 h-4" />
                </span>
              </Button>
              <Button asChild href={`mailto:${profile.contact.email}`} size="lg" variant="outline" className="flex-1 sm:flex-none">
                <span className="flex items-center gap-2"><IconMail className="w-4 h-4" />Email me</span>
              </Button>
              <Button onClick={() => scrollTo('highlights')} size="lg" variant="ghost" className="flex-1 sm:flex-none">
                See how I work
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-2 text-sm text-text-secondary animate-fade-in" style={{ animationDelay: '0.5s' }}>
              <span className="inline-flex items-center gap-1.5">
                <IconMapPin className="w-3.5 h-3.5" />
                <RevealText text={profile.contact.location} />
                <span className="text-text-secondary/70">· remote-friendly</span>
              </span>
              {[
                { href: profile.social.github, label: 'GitHub', Icon: IconGithub },
                { href: profile.social.linkedin, label: 'LinkedIn', Icon: IconLinkedin },
                { href: whatsappLink(profile.contact.phone, whatsappGreeting(profile.name)), label: 'WhatsApp', Icon: IconWhatsapp },
              ].map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{label}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="order-1 md:order-2 flex justify-center animate-fade-in">
            <div className="relative">
              <div className="absolute -inset-6 rounded-full bg-gradient-to-br from-primary/25 to-secondary/25 blur-3xl" />
              <ParticlePortrait
                alt={`${profile.name}, drawn in particles`}
                className="relative w-[15rem] h-[18.75rem] sm:w-[19rem] sm:h-[23.75rem] md:w-[25rem] md:h-[31.25rem] touch-pan-y"
              />
            </div>
          </div>
        </div>

        <dl className="max-w-5xl mx-auto mt-12 md:mt-16 grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden border border-border/60 bg-border/60 animate-slide-up" style={{ animationDelay: '0.6s' }}>
          {proof.map(p => (
            <div key={p.label} className="bg-surface/80 backdrop-blur px-4 py-4 sm:py-5 text-center md:text-left">
              <dt className="sr-only">{p.label}</dt>
              <dd>
                <CountUp value={p.value} className="block text-2xl sm:text-3xl font-display font-bold" style={{ color: `hsl(var(${p.color}))` }} />
                <span className="block text-xs sm:text-sm text-text-secondary mt-1 leading-snug">{p.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
