import { PageTitle } from '@/shared/ui/PageTitle'
import { Benefits } from './components/Benefits'
import { ContactSection } from './components/ContactSection'
import { Hero } from './components/Hero'
import { Pantheons } from './components/Pantheons'
import { PopularFigurines } from './components/PopularFigurines'
import { StorySection } from './components/StorySection'

export const HomePage = () => (
  <>
    <PageTitle />
    <Hero />
    <Pantheons />
    <PopularFigurines />
    <StorySection />
    <Benefits />
    <ContactSection />
  </>
)
