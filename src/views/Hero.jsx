import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import picture from '../assets/Portfolio/picture.png';
import GlyphPortal from './ui/glyph-portal';
import { MorphingText } from './ui/morphing-text';
import { PixelImage } from './ui/pixel-image';

// The first morph starts on entry, so the name sits second: it is the first text to settle.
const HEADLINES = ['FULL-STACK DEV', 'MOIZ JAWAD', 'FLUTTER DEV'];

/**
 * Home entrance — Glyph Portal through "MOIZ" (Netflix-dark theme).
 * Scroll into the letter to reveal the intro stage.
 * Phone (≤767px): shorter scrollLength so zoom stays escapable (FR-007).
 * `still` renders the frozen first frame (shown on the MacBook screen in MacIntro).
 */
const Hero = ({ still = false }) => {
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

  return (
    <div id={still ? undefined : 'home'} className="relative w-full bg-[#050505]">
      <GlyphPortal
        word="MOIZ"
        focusChar="O"
        interactive
        still={still}
        scrollLength={scrollLength}
        fontWeight={900}
        fontFamily='Impact, Haettenschweiler, "Arial Black", "Helvetica Neue", Arial, sans-serif'
        enterLabel="Enter portfolio"
        annotations={false}
        style={{
          // Letters are a clip into --gp-field on top of --gp-paper.
          // Paper must stay black; field must be bright red or MOIZ disappears.
          '--gp-paper': '#050505',
          '--gp-ink': '#ffffff',
          '--gp-field': '#E50914',
          '--gp-foreground': '#ffffff',
        }}
        background={
          <div
            className="absolute inset-0"
            style={{
              transform: 'scale(var(--gp-field-scale, 1))',
              background: `
                radial-gradient(circle at 30% 20%, #ff2a2a 0%, transparent 42%),
                radial-gradient(circle at 70% 70%, #7f0008 0%, transparent 45%),
                linear-gradient(145deg, #E50914 0%, #b20710 48%, #6b0008 100%)
              `,
            }}
          />
        }
        front={
          <>
            <div className="absolute top-8 left-6 right-6 md:left-12 md:right-12 flex items-center justify-between gap-4 pointer-events-none">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-black/80 border border-red-600/40 text-[10px] font-mono uppercase tracking-widest text-white">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping" />
                <span className="text-red-500 font-bold">Netflix Developer Series</span>
                <span className="text-white/40">|</span>
                <span className="text-white/70">2025 – 2026</span>
              </div>
              <span className="hidden sm:inline text-[10px] font-mono uppercase tracking-widest text-white/50">
                Karachi, PK
              </span>
            </div>
            <p
              className="absolute left-0 right-0 text-center text-xs md:text-sm font-mono uppercase tracking-[0.2em] text-white/60"
              style={{ top: 'calc(var(--gp-word-top, 35%) - 2.5rem)' }}
            >
              A different way into the story
            </p>
          </>
        }
      >
        <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="shrink-0 whitespace-nowrap px-2.5 py-0.5 bg-red-600 text-white font-black text-xs rounded tracking-widest">
                NOW
              </span>
              <span className="min-w-0 text-white/80 text-[10px] sm:text-xs font-mono tracking-wide sm:tracking-widest uppercase">
                Junior Flutter Developer at TeamX Pakistan
              </span>
            </div>
            <div
              ref={headlineRef}
              className="h-9 md:h-15 text-4xl md:text-6xl font-black tracking-tighter leading-none md:leading-none text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]"
            >
              <h2 className={morph ? 'sr-only' : undefined}>MOIZ JAWAD</h2>
              {morph && (
                <div aria-hidden="true">
                  <MorphingText
                    texts={HEADLINES}
                    className="mx-0 h-full max-w-none text-left text-[length:inherit] lg:text-[length:inherit] md:h-full font-black leading-none whitespace-nowrap"
                  />
                </div>
              )}
            </div>
            <p className="text-sm md:text-base text-white/75 font-light leading-relaxed max-w-xl">
              Flutter and full-stack developer building scalable mobile and web applications, with
              React on the front end and Node.js, Express, MongoDB, and Supabase on the back end.
            </p>
            <div className="flex flex-wrap gap-3 relative z-10">
              <a
                href="#projects"
                className="min-h-11 min-w-[44px] touch-manipulation px-8 py-3.5 bg-white text-black font-bold text-xs uppercase tracking-widest rounded hover:bg-red-600 hover:text-white transition-all duration-300 inline-flex items-center justify-center gap-2"
              >
                View Projects
              </a>
              <a
                href="#contact"
                className="min-h-11 min-w-[44px] touch-manipulation px-8 py-3.5 bg-neutral-900 text-white border border-white/20 font-bold text-xs uppercase tracking-widest rounded hover:border-red-600/50 transition-all duration-300 inline-flex items-center justify-center"
              >
                Contact Me
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-[240px] md:w-[280px] p-3 bg-[#141414] rounded-2xl border border-red-600/40 shadow-[0_30px_60px_rgba(0,0,0,0.9)]">
              <div className="mb-2 w-fit px-3 py-1 bg-red-600 text-white font-mono text-[10px] font-bold tracking-widest rounded">
                FEATURED DEV
              </div>
              <div ref={pictureRef} role="img" aria-label="Moiz Jawad" className="h-[280px] md:h-[320px]">
                {still || reduceMotion ? (
                  <img src={picture} alt="" className="size-full object-cover object-top rounded-xl" />
                ) : (
                  pictureInView && (
                    <PixelImage
                      src={picture}
                      grid="8x8"
                      className="size-full md:size-full [&_img]:size-full [&_img]:object-top [&_img]:rounded-xl"
                    />
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </GlyphPortal>
    </div>
  );
};

export default Hero;
