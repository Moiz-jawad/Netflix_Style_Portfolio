import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { siExpress, siFlutter, siMongodb, siNodedotjs, siReact, siSupabase } from 'simple-icons';
import { chapters } from './stackPhone/story';

const REDUCE = '(prefers-reduced-motion: reduce)';
const subscribe = (onChange) => {
  const media = window.matchMedia(REDUCE);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};

const LOGOS = {
  Flutter: siFlutter,
  React: siReact,
  'Node.js': siNodedotjs,
  Express: siExpress,
  MongoDB: siMongodb,
  Supabase: siSupabase,
};

// Each line slides up out of its own mask when the chapter turns active.
const rise =
  'block translate-y-[110%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-[active=true]/chapter:translate-y-0 group-focus-within/chapter:translate-y-0';
const Line = ({ delay, className = '', children }) => (
  <span className="block overflow-hidden pb-1">
    <span className={`${rise} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </span>
  </span>
);

const button =
  'min-h-11 px-7 font-semibold text-xs uppercase tracking-[0.18em] inline-flex items-center justify-center transition-colors';

const Chapter = ({ chapter, index, last }) => (
  <>
    <Line delay={0} className="text-[11px] font-mono uppercase tracking-[0.3em] text-white/50">
      <span className="text-red-500">0{index + 1}</span> / {chapter.label}
    </Line>
    <h2 className="mt-3 text-4xl md:text-6xl font-semibold tracking-[-0.035em] leading-[1.02] text-white text-balance">
      <Line delay={80}>{chapter.title}</Line>
    </h2>
    <p className="mt-3 md:mt-5 text-sm md:text-base leading-relaxed text-white/60">
      <Line delay={160}>{chapter.copy}</Line>
    </p>
    {chapter.tech.length > 0 && (
      <Line delay={240} className="pt-4">
        <span className="flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-4">
          {chapter.tech.map((name) => (
            <span key={name} className="inline-flex items-center gap-2 text-xs text-white/70">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
                <path d={LOGOS[name].path} />
              </svg>
              {name}
            </span>
          ))}
        </span>
      </Line>
    )}
    {last && (
      <Line delay={320} className="pt-5">
        <span className="flex flex-wrap gap-3">
          <a href="#projects" className={`${button} bg-white text-black hover:bg-red-600 hover:text-white`}>
            View Projects
          </a>
          <a href="#contact" className={`${button} border border-white/25 text-white hover:border-red-600`}>
            Contact Me
          </a>
        </span>
      </Line>
    )}
  </>
);

/** Scroll story: 3D phones walk through the stack. Plain text when motion is reduced or there is no 3D. */
const StackPhone = () => {
  const reduce = useSyncExternalStore(subscribe, () => window.matchMedia(REDUCE).matches);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const textRefs = useRef([]);
  const plain = reduce || failed;

  useEffect(() => {
    if (plain) return undefined;
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    let cancelled = false;
    let scene = null;
    const lost = () => setFailed(true);
    canvas.addEventListener('webglcontextlost', lost);

    // three.js is only fetched once the section is one screen away.
    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        try {
          const { createPhoneScene } = await import('./stackPhone/scene');
          if (cancelled) return;
          scene = await createPhoneScene({ canvas, section, texts: textRefs.current, onChapter: setActive });
          if (cancelled) scene?.stop();
          else if (!scene) setFailed(true);
        } catch (error) {
          console.warn('3D is off:', error);
          if (!cancelled) setFailed(true);
        }
      },
      { rootMargin: '100% 0px' },
    );
    near.observe(section);

    return () => {
      cancelled = true;
      near.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      scene?.stop();
    };
  }, [plain]);

  const last = chapters.length - 1;

  // Scroll to the middle of a chapter.
  const goTo = ({ at: [from, to] }) => {
    const section = sectionRef.current;
    const progress = from === 0 ? 0 : to === 1 ? 1 : (from + to) / 2;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + progress * (section.offsetHeight - window.innerHeight), behavior: 'smooth' });
  };

  if (plain) {
    return (
      <section aria-label="My stack" className="bg-[#050505] px-5 py-24 md:px-14">
        <div className="mx-auto max-w-3xl space-y-16">
          {chapters.map((chapter, i) => (
            <div key={chapter.label} data-active="true" className="group/chapter">
              <Chapter
                chapter={i === 0 ? { ...chapter, copy: 'From screen to database.' } : chapter}
                index={i}
                last={i === last}
              />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} aria-label="My stack" className="relative h-[650vh] bg-[#050505]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_45%_60%_at_67%_42%,rgba(255,255,255,0.09),transparent_70%),radial-gradient(ellipse_70%_35%_at_67%_105%,rgba(229,9,20,0.22),transparent_70%)]" />
        {chapters.map((chapter, i) => (
          <span
            key={chapter.word}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-[12%] md:top-[16%] text-center font-black leading-none tracking-tighter text-white/[0.045] text-[27vw] md:text-[19vw] transition-all duration-1000 ease-out ${
              active === i ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            {chapter.word}
          </span>
        ))}
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="3D phones showing my apps. Drag to rotate, tap a screen to open it."
          className="absolute inset-0 size-full cursor-grab touch-pan-y"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#050505] via-[#050505]/80 to-transparent md:inset-y-0 md:right-auto md:h-auto md:w-1/2 md:bg-gradient-to-r" />
        {chapters.map((chapter, i) => (
          <div
            key={chapter.label}
            ref={(el) => {
              textRefs.current[i] = el;
            }}
            data-active={i === 0}
            className="group/chapter pointer-events-none absolute inset-x-5 bottom-20 opacity-0 transition-opacity duration-300 data-[active=true]:opacity-100 focus-within:opacity-100 md:inset-x-auto md:left-14 md:top-1/2 md:bottom-auto md:h-0 md:w-[26rem]"
          >
            <div className="md:-translate-y-1/2 group-data-[active=true]/chapter:[&_a]:pointer-events-auto">
              <Chapter chapter={chapter} index={i} last={i === last} />
            </div>
          </div>
        ))}
        <nav aria-label="Stack chapters" className="absolute inset-x-5 bottom-3 flex gap-2 md:inset-x-auto md:left-14 md:w-[26rem]">
          {chapters.map((chapter, i) => (
            <button
              key={chapter.label}
              type="button"
              onClick={() => goTo(chapter)}
              aria-current={active === i ? 'step' : undefined}
              className="group min-h-11 flex-1 text-left"
            >
              <span className={`block h-px transition-colors duration-500 ${active === i ? 'bg-red-500' : 'bg-white/20 group-hover:bg-white/60'}`} />
              <span className={`mt-2 block text-[9px] font-mono uppercase tracking-wider ${active === i ? 'text-white' : 'text-white/40 group-hover:text-white/70'}`}>
                {chapter.label}
              </span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
};

export default StackPhone;
