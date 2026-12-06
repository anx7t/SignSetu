import { Nav, Hero, Steps, OpdStory, Benefits, Languages, TryIt, Roadmap, Cta, Footer } from '@/components/landing/Sections'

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
        <TryIt />
        <Roadmap />
        <Cta />
      </main>
      <Footer />
    </>
  )
}
