import { useEffect } from 'react'
import AmbientBackground from './components/AmbientBackground'
import Header from './components/Header'
import Hero from './components/Hero'
import Highlights from './components/Highlights'
import HowIWork from './components/HowIWork'
import About from './components/About'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Experience from './components/Experience'
import Education from './components/Education'
import GithubActivity from './components/GithubActivity'
import Contact from './components/Contact'
import Footer from './components/Footer'
import { SideDock } from './components/SideDock'
import { ThemeButtons } from './components/ThemeToggle'
import { ContactButtons } from './components/ContactDock'
import { EffectsButtons } from './components/EffectsToggle'
import BackgroundEffects from './components/BackgroundEffects'
import SoundEffects from './components/SoundEffects'
import SoundControl from './components/SoundControl'
import Blogs from './components/Blogs'
import Testimonials from './components/Testimonials'

// Import data
import profileData from './data/profile.json'
import skillsData from './data/skills.json'
import experienceData from './data/experience.json'
import educationData from './data/education.json'
import projectsData from './data/projects.json'
import testimonialsData from './data/testimonials.json'

// Import types
import type { Profile, SkillsData, ExperienceData, EducationData, ProjectsData, TestimonialsData } from './types'

function App() {
  const profile = profileData as Profile
  const skills = skillsData as SkillsData
  const experience = experienceData as ExperienceData
  const education = educationData as EducationData
  const projects = projectsData as ProjectsData
  const testimonials = testimonialsData as TestimonialsData
  const hasTestimonials = testimonials.testimonials.length > 0

  const totalProjects = (projects.projects?.length || 0) + (projects.aiProjects?.length || 0)

  useEffect(() => {
    // Update document title with profile name
    document.title = `${profile.name} - ${profile.role}`
    
    // Update meta description
    const metaDescription = document.querySelector('meta[name="description"]')
    if (metaDescription) {
      metaDescription.setAttribute('content', profile.summary)
    }
  }, [profile])

  return (
    <div className="min-h-screen bg-background pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <AmbientBackground />
      <Header profile={profile} hasTestimonials={hasTestimonials} />
      
      <main>
        <Hero profile={profile} projectCount={totalProjects} />
        <Highlights />
        <HowIWork />
        <Experience experience={experience} profile={profile} />
        <Projects projects={projects} />
        <Skills skills={skills} projects={projects} />
        <About profile={profile} projectCount={totalProjects} />
        <Testimonials testimonials={testimonials} />
        <Education education={education} />
        <GithubActivity profile={profile} />
        <Blogs />
        <Contact profile={profile} />
      </main>
      
      <Footer profile={profile} />
      {/* After the sections, so it paints above their backgrounds but below their (lifted) content */}
      <BackgroundEffects />
      <SoundEffects />
      <SoundControl />
      <SideDock>
        <ContactButtons profile={profile} />
        <ThemeButtons />
        <EffectsButtons />
      </SideDock>
    </div>
  )
}

export default App
