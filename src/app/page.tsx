import { Nav, Hero, Steps, OpdStory, Benefits, Languages, Cta, Footer } from '@/components/landing/Sections'

export default function Landing() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Steps />
        <OpdStory />
        <Benefits />
        <Languages />
        <Cta />
      </main>
      <Footer />
    </>
  )
}
