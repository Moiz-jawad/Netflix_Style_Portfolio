import { useState } from 'react';
import SmoothScroll from './views/SmoothScroll';
import NetflixPreloader from './views/NetflixPreloader';
import CustomCursor from './views/CustomCursor';
import Navbar from './views/Navbar';
import MacIntro from './views/MacIntro';
import Hero from './views/Hero';
import About from './views/About';
import StackPhone from './views/StackPhone';
import Expertise from './views/Expertise';
import Skills from './views/Skills';
import Projects from './views/Projects';
import Contact from './views/Contact';
import Footer from './views/Footer';

function App() {
  const [loading, setLoading] = useState(true);

  return (
    <SmoothScroll enabled={!loading}>
      <div className="page-shell bg-[#050505] min-h-screen text-white relative cursor-auto md:cursor-none selection:bg-red-600 selection:text-white">
        {loading && <NetflixPreloader onComplete={() => setLoading(false)} />}
        <CustomCursor />
        {/* Scrolls away with the page — not fixed */}
        <Navbar />
        <MacIntro loading={loading} />
        <Hero />
        <About />
        <StackPhone />
        <Expertise />
        <Skills />
        <Projects />
        <Contact />
        <Footer />
      </div>
    </SmoothScroll>
  );
}

export default App;
