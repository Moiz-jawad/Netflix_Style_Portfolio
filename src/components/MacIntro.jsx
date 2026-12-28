import Hero from './Hero';
import { MacbookScroll } from './ui/macbook-scroll';

/** Page opener — the camera zooms into a MacBook whose screen becomes the Hero below. */
const MacIntro = () => (
  <MacbookScroll
    title={
      <>
        Hi, I&apos;m Moiz Jawad. <br /> Welcome to my portfolio.
      </>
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
