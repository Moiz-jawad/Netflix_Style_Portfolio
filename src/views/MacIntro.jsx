import Hero from './Hero';
import { DiaTextReveal } from './ui/dia-text-reveal';
import { MacbookScroll } from './ui/macbook-scroll';

/** Page opener — the camera zooms into a MacBook whose screen becomes the Hero below. */
const MacIntro = ({ loading }) => (
  <MacbookScroll
    title={
      // The key restarts the one-time sweep once the preloader stops covering it.
      <DiaTextReveal
        key={String(loading)}
        text={"Hi, I'm Moiz Jawad.\nWelcome to my portfolio."}
        colors={['#6b0008', '#E50914', '#ff6b6b', '#ffffff']}
        textColor="#ffffff"
        duration={3}
        className={loading ? 'invisible whitespace-pre-line' : 'whitespace-pre-line'}
      />
    }
    badge={
      <a href="https://github.com/Moiz-jawad" target="_blank" rel="noopener noreferrer" aria-label="Moiz Jawad on GitHub">
        <img src="/apple-touch-icon.png" alt="" className="h-10 w-10 -rotate-12 transform rounded-full" />
      </a>
    }
  >
    <Hero still />
  </MacbookScroll>
);

export default MacIntro;
