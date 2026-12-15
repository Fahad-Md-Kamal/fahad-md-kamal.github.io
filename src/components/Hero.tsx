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

const resolveAsset = (path: string) => {
  if (!path || path.startsWith('http')) return path
  const base = import.meta.env.BASE_URL || '/'
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`
}

export default function Hero({ profile }: HeroProps) {
  const years = profile.career?.startDate
    ? Math.floor((Date.now() - new Date(profile.career.startDate).getTime()) / (1000 * 60 * 60 * 24 * 365.25))
    : 6

  // Every number says where it comes from.
  const proof = [
    { value: `${years}+`, label: 'years building production backends' },
    { value: '3K+', label: 'daily users on the Mevrik platform' },
    { value: '99.9%', label: 'availability on that platform' },
    { value: '5M+', label: 'records through the data pipelines' },
  ]

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <section id="hero" className="relative min-h-screen flex items-center overflow-hidden bg-background pt-24 pb-12 px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 left-1/4 w-[32rem] h-[32rem] rounded-full bg-primary/20 blur-[120px] animate-float-slow" />
        <div className="absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-secondary/20 blur-[120px] animate-float-slower" />
      </div>

      <div className="section-container relative w-full">
        <div className="max-w-5xl mx-auto grid md:grid-cols-[1fr_auto] gap-8 md:gap-14 items-center">
          <div className="order-2 md:order-1 text-center md:text-left">
            {profile.availability.status === 'open' && (
              <div className="inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-3.5 py-1.5 text-xs sm:text-sm text-green-400 mb-5 animate-fade-in">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Open to full-time roles
              </div>
            )}

            <p className="font-mono text-sm text-primary mb-3 animate-fade-in">Hi, I'm {profile.name}.</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold leading-[1.08] tracking-tight mb-5 animate-fade-in" style={{ animationDelay: '0.1s' }}>
              Senior backend engineer who ships <span className="gradient-text">secure, scalable systems</span> and production AI.
            </h1>
            {profile.slogan && (
              <p className="text-lg sm:text-xl font-display font-medium text-text-primary/90 mb-3 animate-fade-in" style={{ animationDelay: '0.15s' }}>
                “{profile.slogan}”
              </p>
            )}
            <p className="text-base sm:text-lg text-text-secondary leading-relaxed max-w-xl mx-auto md:mx-0 mb-7 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              Python and Go across healthcare, SaaS and data platforms. I design the APIs, pipelines and LLM features that stay up under real load.
            </p>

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
                View my work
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
              <div className="absolute -inset-6 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 blur-3xl" />
              <ParticlePortrait
                src={resolveAsset(profile.avatar)}
                alt={profile.name}
                className="relative w-[11rem] h-[13.75rem] sm:w-[15rem] sm:h-[18.75rem] md:w-[19rem] md:h-[23.75rem] touch-pan-y"
              />
            </div>
          </div>
        </div>

        <dl className="max-w-5xl mx-auto mt-12 md:mt-16 grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden border border-border/60 bg-border/60 animate-slide-up" style={{ animationDelay: '0.6s' }}>
          {proof.map(p => (
            <div key={p.label} className="bg-surface/80 backdrop-blur px-4 py-4 sm:py-5 text-center md:text-left">
              <dt className="sr-only">{p.label}</dt>
              <dd>
                <CountUp value={p.value} className="block text-2xl sm:text-3xl font-display font-bold text-primary" />
                <span className="block text-xs sm:text-sm text-text-secondary mt-1 leading-snug">{p.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
