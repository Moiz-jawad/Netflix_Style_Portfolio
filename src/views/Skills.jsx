import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import FocusPullCarousel from '@/components/ui/focus-pull-carousel';
import { skillCategories } from '@/models/skills';

gsap.registerPlugin(ScrollTrigger);

/**
 * Skills focus rack — scroll-linked Focus Pull Carousel.
 *
 * Viewport bands (contracts/mobile-motion-parity.md):
 * - Phone: max-width 767px → pin + scrub with shorter travel
 * - Wide:  min-width 768px → pin + scrub with full travel
 * Reduced motion: no pin/scrub; strip stays readable + swipeable.
 */

const slides = skillCategories.map((category, i) => ({
  title: category.title,
  caption: category.desc,
  image: category.image,
  alt: category.alt,
  overlay: (
    <div
      className={`flex h-full flex-col justify-between p-6 md:p-8 ${
        category.title === 'Certificates'
          ? 'bg-gradient-to-t from-black via-black/65 to-red-950/25'
          : 'bg-gradient-to-t from-black via-black/75 to-black/25'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="rounded border border-red-600/40 bg-red-600/20 px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-widest text-red-400 backdrop-blur-sm">
          {category.tag}
        </span>
        <span className="font-mono text-xs text-white/55">
          [ {String(i + 1).padStart(2, '0')} / {String(skillCategories.length).padStart(2, '0')} ]
        </span>
      </div>

      <div className="space-y-3">
        <h3 className="text-3xl md:text-4xl font-black tracking-tight text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)]">
          {category.title}
        </h3>
        <p className="max-w-[36ch] text-sm leading-relaxed text-white/85 md:text-base">{category.desc}</p>
      </div>

      <div data-skill-tags className="flex flex-wrap gap-2 border-t border-white/20 pt-4">
        {category.skills.map((skill) => (
          <span
            key={skill}
            className="rounded border border-white/20 bg-black/50 px-2.5 py-1 font-mono text-[11px] text-white/90 backdrop-blur-sm"
          >
            {skill}
          </span>
        ))}
      </div>
    </div>
  ),
}));

function createSkillsScrub({ section, pin, carouselRef, stepHeightFactor }) {
  const steps = Math.max(1, skillCategories.length - 1);
  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: () => `+=${steps * window.innerHeight * stepHeightFactor}`,
    pin,
    scrub: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      carouselRef.current?.setProgress(self.progress);
    },
  });
  requestAnimationFrame(() => carouselRef.current?.setProgress(0));
}

const Skills = () => {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const carouselRef = useRef(null);
  const tagPopsRef = useRef([]);

  // One paused pop per card, played the first time that card comes into focus.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const pops = [...sectionRef.current.querySelectorAll('[data-skill-tags]')].map((row) =>
      animate(row.children, {
        opacity: [0, 1],
        scale: [0.4, 1],
        duration: 450,
        delay: stagger(90, { start: 100 }),
        ease: 'outBack',
        autoplay: false,
      }),
    );
    tagPopsRef.current = pops;

    return () => {
      tagPopsRef.current = [];
      pops.forEach((pop) => pop.revert());
    };
  }, []);

  const popTags = useCallback((index) => tagPopsRef.current[index]?.play(), []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      const section = sectionRef.current;
      const pin = pinRef.current;

      // Wide: full travel. Phone: shorter steps so racks stay escapable (research.md).
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        createSkillsScrub({
          section,
          pin,
          carouselRef,
          stepHeightFactor: 0.95,
        });
      });

      mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
        createSkillsScrub({
          section,
          pin,
          carouselRef,
          stepHeightFactor: 0.72,
        });
      });

      const onViewportChange = () => ScrollTrigger.refresh();
      window.addEventListener('orientationchange', onViewportChange);
      window.visualViewport?.addEventListener('resize', onViewportChange);

      return () => {
        window.removeEventListener('orientationchange', onViewportChange);
        window.visualViewport?.removeEventListener('resize', onViewportChange);
      };
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative w-full bg-[#0b0b0b] text-white overflow-x-clip"
    >
      <div
        ref={pinRef}
        className="relative flex min-h-[100svh] flex-col justify-center py-20 md:py-8"
      >
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black via-[#140203] to-black opacity-80" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <h1
            className="text-[22vw] md:text-[16vw] font-black uppercase leading-none tracking-tighter text-transparent mix-blend-overlay"
            style={{ WebkitTextStroke: '2px rgba(229,9,20,0.28)' }}
            aria-hidden="true"
          >
            SKILLS
          </h1>
        </div>

        <div className="relative z-10 mx-auto mb-8 max-w-3xl px-6 text-center md:mb-12 md:px-12">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-red-500">
            Stack · Systems · Delivery
          </p>
          <h2 className="text-3xl font-black tracking-tight text-balance md:text-5xl">
            Every skill, brought into focus.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/55 md:text-base">
            Scroll to rack focus through each stack — the same curve, blur, and flatten as dragging the
            strip. On phones, swipe the strip or keep scrolling.
          </p>
        </div>

        <motion.div
          className="relative z-10"
          onViewportEnter={() => popTags(carouselRef.current?.getActive())}
          viewport={{ once: true, amount: 0.5 }}
        >
          <FocusPullCarousel
            ref={carouselRef}
            slides={slides}
            height="min(72svh, 680px)"
            cardWidth="min(max(72vw, 280px), 420px)"
            aspect="3 / 4"
            blur={7}
            autoplay={0}
            background="transparent"
            ink="#f5f5f5"
            radius="28px"
            scrollLinked
            showNav={false}
            ariaLabel="Skills carousel"
            onChange={popTags}
          />
        </motion.div>
      </div>
    </section>
  );
};

export default Skills;
