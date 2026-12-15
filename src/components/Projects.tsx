import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { ProjectsData, Project } from '../types'
import { Button } from './ui/button'
import { ProjectImage } from './ProjectImage'
import ProjectModal from './ProjectModal'
import RevealText from './RevealText'
import Reveal from './Reveal'

interface ProjectsProps {
  projects: ProjectsData
}

interface ProjectCardProps {
  project: Project
  onOpen: (project: Project) => void
  delay?: number
}

const MAX_VISIBLE_TECH = 4

function ProjectCard({ project, onOpen, delay = 0 }: ProjectCardProps) {
  const visibleTech = project.technologies.slice(0, MAX_VISIBLE_TECH)
  const hiddenCount = project.technologies.length - visibleTech.length

  return (
    <Reveal delay={delay}>
      <Card
        role="button"
        tabIndex={0}
        onClick={() => onOpen(project)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(project) } }}
        className="group hover:border-primary/50 hover:-translate-y-1 hover:shadow-glow transition-all duration-300 flex flex-col h-full overflow-hidden cursor-pointer"
      >
        <ProjectImage
          project={project}
          className="relative aspect-[16/9] w-full border-b border-border/60 overflow-hidden bg-gradient-to-br from-primary/10 via-surface to-secondary/10"
        />

        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <RevealText
              as={CardTitle as any}
              text={project.title}
              className="text-lg font-display font-semibold text-text-primary group-hover:text-primary transition-colors"
            />
            {project.featured && (
              <Badge variant="default" className="border-primary text-primary bg-primary/10 flex-shrink-0">
                Featured
              </Badge>
            )}
          </div>
          <CardDescription className="text-text-secondary text-sm leading-relaxed line-clamp-2">
            {project.shortDescription}
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-0 flex-1 flex flex-col justify-end">
          <div className="flex flex-wrap gap-2 mb-4">
            {visibleTech.map((tech, index) => (
              <Badge
                key={index}
                variant="outline"
                className="font-mono text-xs"
                style={{
                  borderBottomColor: tech.color,
                  borderBottomWidth: '2px',
                  borderBottomStyle: 'solid'
                }}
              >
                {tech.name}
              </Badge>
            ))}
            {hiddenCount > 0 && (
              <Badge variant="outline" className="font-mono text-xs text-text-secondary">
                +{hiddenCount} more
              </Badge>
            )}
          </div>
          <div className="text-sm text-primary font-medium flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
            View details
            <span aria-hidden="true">→</span>
          </div>
        </CardContent>
      </Card>
    </Reveal>
  )
}

export default function Projects({ projects }: ProjectsProps) {
  // Separate regular projects and AI projects
  const systemsProjects = projects.projects || []
  const aiProjects = projects.aiProjects || []
  const allProjects = [...systemsProjects, ...aiProjects]

  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const selectedIndex = selectedProject ? allProjects.findIndex(p => p.id === selectedProject.id) : -1

  return (
    <section id="projects" className="py-20 md:py-28 bg-surface/90 section-glow [--glow:var(--blue)] [--glow2:var(--primary)] [--glow-x:50%] [--glow-y:0%]">
      <div className="section-container">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <Reveal className="mb-16">
            <div className="section-eyebrow">
              <RevealText text="Selected Work" />
            </div>
            <RevealText as="h2" text="Engineering Systems" className="section-title" />
            <p className="text-lg text-text-secondary max-w-3xl mb-8">
              Production systems built for scale, reliability, and maintainability.
              Focus on architecture decisions, performance impact, and real-world constraints.
            </p>
          </Reveal>

          {/* Tabs */}
          <Tabs defaultValue="all" className="mb-12">
            <TabsList className="w-full mb-12 grid grid-cols-1 sm:grid-cols-3 h-auto">
              <TabsTrigger value="all" className="font-mono text-xs md:text-sm p-2 md:p-3">
                <span className="hidden sm:inline">All Projects ({allProjects.length})</span>
                <span className="sm:hidden">All ({allProjects.length})</span>
              </TabsTrigger>
              <TabsTrigger value="systems" className="font-mono text-xs md:text-sm p-2 md:p-3">
                <span className="hidden sm:inline">Backend Systems ({systemsProjects.length})</span>
                <span className="sm:hidden">Backend ({systemsProjects.length})</span>
              </TabsTrigger>
              <TabsTrigger value="ai" className="font-mono text-xs md:text-sm p-2 md:p-3">
                <span className="hidden sm:inline">AI & LLM Systems ({aiProjects.length})</span>
                <span className="sm:hidden">AI ({aiProjects.length})</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all">
              <div className="space-y-12">
                {systemsProjects.length > 0 && (
                  <div>
                    <div className="flex items-center gap-4 mb-8">
                      <RevealText as="h3" text="Backend & Infrastructure" className="text-xl font-display text-primary" />
                      <div className="flex-1 h-px bg-gradient-to-r from-border to-transparent"></div>
                    </div>
                    <div className="grid lg:grid-cols-2 gap-8">
                      {systemsProjects.map((project, i) => (
                        <ProjectCard key={project.id} project={project} onOpen={setSelectedProject} delay={i * 80} />
                      ))}
                    </div>
                  </div>
                )}
                {aiProjects.length > 0 && (
                  <div>
                    <div className="flex items-center gap-4 mb-8">
                      <RevealText as="h3" text="AI & LLM Systems" className="text-xl font-display text-secondary" />
                      <div className="flex-1 h-px bg-gradient-to-r from-border to-transparent"></div>
                    </div>
                    <div className="grid lg:grid-cols-2 gap-8">
                      {aiProjects.map((project, i) => (
                        <ProjectCard key={project.id} project={project} onOpen={setSelectedProject} delay={i * 80} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="systems">
              <div className="space-y-12">
                <div>
                  <div className="flex items-center gap-4 mb-8">
                    <RevealText as="h3" text="Backend & Infrastructure" className="text-xl font-display text-primary" />
                    <div className="flex-1 h-px bg-gradient-to-r from-border to-transparent"></div>
                  </div>
                  <div className="grid lg:grid-cols-2 gap-8">
                    {systemsProjects.map((project, i) => (
                      <ProjectCard key={project.id} project={project} onOpen={setSelectedProject} delay={i * 80} />
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="ai">
              <div className="space-y-12">
                <div>
                  <div className="flex items-center gap-4 mb-8">
                    <RevealText as="h3" text="AI & LLM Systems" className="text-xl font-display text-secondary" />
                    <div className="flex-1 h-px bg-gradient-to-r from-border to-transparent"></div>
                  </div>
                  <div className="grid lg:grid-cols-2 gap-8">
                    {aiProjects.map((project, i) => (
                      <ProjectCard key={project.id} project={project} onOpen={setSelectedProject} delay={i * 80} />
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Engineering Notes Section */}
          <Reveal as={Card as any} className="mt-20 bg-surface border-border/60">
            <CardHeader>
              <RevealText as={CardTitle as any} text="Engineering Notes" className="text-lg font-display text-primary" />
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <Reveal as={Card as any} delay={0} className="bg-background border-border/60">
                  <CardHeader className="pb-3">
                    <RevealText as={CardTitle as any} text="TRADE-OFFS" className="text-xs font-mono text-secondary" />
                  </CardHeader>
                  <CardContent className="text-sm text-text-secondary leading-relaxed">
                    Chose a classical OpenCV Haar-cascade over a heavier trained model for larvae triage in B-DOPS:
                    fast and explainable, as a triage aid rather than a final diagnosis. Real-time delivery in the
                    omnichannel platform used a hosted HTTP push service instead of running WebSockets in-house.
                  </CardContent>
                </Reveal>

                <Reveal as={Card as any} delay={80} className="bg-background border-border/60">
                  <CardHeader className="pb-3">
                    <RevealText as={CardTitle as any} text="SCALE PATTERNS" className="text-xs font-mono text-secondary" />
                  </CardHeader>
                  <CardContent className="text-sm text-text-secondary leading-relaxed">
                    Heavy work is moved off the request path: a queue-driven S3 → SQS → Lambda pipeline converts
                    uploads to geoparquet for Athena, and Celery workers handle async jobs, so APIs stay responsive.
                  </CardContent>
                </Reveal>

                <Reveal as={Card as any} delay={160} className="bg-background border-border/60">
                  <CardHeader className="pb-3">
                    <RevealText as={CardTitle as any} text="SECURITY" className="text-xs font-mono text-secondary" />
                  </CardHeader>
                  <CardContent className="text-sm text-text-secondary leading-relaxed">
                    Led a security review of the geospatial platform that addressed a query-builder injection risk
                    and token-handling concerns, and built deny-first IAM with audit logging in Ledgerly.
                  </CardContent>
                </Reveal>
              </div>
            </CardContent>
          </Reveal>

          {/* CTA */}
          <div className="text-center mt-16">
            <p className="text-text-secondary mb-6 font-mono text-sm">
              // More systems and architectural decisions on GitHub
            </p>
            <Button
              asChild
              href="https://github.com/fahad-md-kamal"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-mono"
            >
              <span className="flex items-center gap-2">
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
                View Repository
              </span>
            </Button>
          </div>
        </div>
      </div>

      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          position={{ index: selectedIndex, total: allProjects.length }}
          prev={allProjects[selectedIndex - 1]}
          next={allProjects[selectedIndex + 1]}
          onNavigate={setSelectedProject}
        />
      )}
    </section>
  )
}
