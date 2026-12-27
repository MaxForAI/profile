import About from '../components/About';
import Archive from '../components/Archive';
import Hero from '../components/Hero';
import Projects from '../components/Projects';
import Research from '../components/Research';
import Writing from '../components/Writing';
import Contact from '../components/Contact';

export default function Home() {
  return (
    <>
      <main id="content">
        <Hero />
        <Projects />
        <Archive />
        <Research />
        <Writing />
        <About />
      </main>
      <Contact />
    </>
  );
}
