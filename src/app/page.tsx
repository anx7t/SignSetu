import { Nav, Hero, Steps, OpdStory, Benefits, Languages, Footer } from '@/components/landing/Sections'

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
      </main>
      <Footer />
    </>
  )
}
