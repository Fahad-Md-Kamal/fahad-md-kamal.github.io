import { useState } from 'react'
import type { EducationData, Education } from '../types'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import RevealText from './RevealText'
import Reveal from './Reveal'

interface EducationProps {
  education: EducationData
}

interface EducationCardProps {
  education: Education
  index: number
}

function resolveAsset(path: string) {
  if (!path) return path
  if (path.startsWith('http')) return path
  const base = import.meta.env.BASE_URL || '/'
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`
}

function EducationCard({ education, index }: EducationCardProps) {
  const [logoError, setLogoError] = useState(false)

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Present'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  }

  return (
    <Reveal delay={index * 100}>
      <Card className="card-hover">
        <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:p-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted p-2">
            {education.logo && !logoError ? (
              <img
                src={resolveAsset(education.logo)}
                alt={`${education.institution} logo`}
                className="h-full w-full object-contain"
                onError={() => setLogoError(true)}
              />
            ) : (
              <span className="text-lg font-bold text-primary">{education.institution[0]}</span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <RevealText as="h3" text={education.degree} className="text-lg font-semibold text-foreground" />
                <p className="mt-1 text-sm text-primary font-medium">
                  {education.website ? (
                    <a href={education.website} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      {education.institution} ↗
                    </a>
                  ) : (
                    education.institution
                  )}
                  <span className="text-text-secondary"> · {education.location}</span>
                </p>
              </div>
              <Badge variant="secondary" className="self-start whitespace-nowrap">
                {formatDate(education.startDate)} - {formatDate(education.endDate)}
              </Badge>
            </div>

            {education.highlights && education.highlights.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {education.highlights.map((highlight, idx) => (
                  <li key={idx} className="rounded-full border border-border/60 bg-background/40 px-3 py-1 text-xs text-text-secondary">
                    {highlight}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>
    </Reveal>
  )
}

export default function Education({ education }: EducationProps) {
  return (
    <section id="education" className="py-14 md:py-20 bg-surface/90 section-glow [--glow:160_84%_39%] [--glow-x:100%] [--glow-y:100%]">
      <div className="section-container">
        <div className="max-w-4xl mx-auto">
          <Reveal className="mb-8">
            <div className="section-eyebrow">
              <RevealText text="Background" />
            </div>
            <RevealText as="h2" text="Education" className="section-title mb-4" />
          </Reveal>

          <div className="space-y-8">
            {education.education.map((edu, index) => (
              <EducationCard key={edu.id} education={edu} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
