import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';

/** Decides which hero effects run. `still` is the frozen copy on the MacBook screen. */
export function useHeroViewModel(still) {
  const [scrollLength, setScrollLength] = useState(2.2);
  const headlineRef = useRef(null);
  const inView = useInView(headlineRef);
  const pictureRef = useRef(null);
  // Mostly on screen, so the reveal does not play while the stage is still fading in.
  const pictureInView = useInView(pictureRef, { once: true, amount: 0.8 });
  const reduceMotion = useReducedMotion();
  const morph = inView && !reduceMotion && !still;

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setScrollLength(mq.matches ? 1.65 : 2.2);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return {
    scrollLength,
    headlineRef,
    pictureRef,
    morph,
    plainPicture: still || reduceMotion,
    pictureInView,
  };
}
