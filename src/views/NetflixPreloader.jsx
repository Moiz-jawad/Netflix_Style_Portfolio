import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

const MinimalPreloader = ({ onComplete }) => {
  const preloaderRef = useRef(null);
  const contentRef = useRef(null);
  const timelineRef = useRef(null);
  const finishedRef = useRef(false);

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    timelineRef.current?.kill();
    if (onComplete) onComplete();
  };

  useEffect(() => {
    const tl = gsap.timeline({ onComplete: finish });
    timelineRef.current = tl;

    tl.set(preloaderRef.current, { autoAlpha: 1 })
      .fromTo(
        contentRef.current,
        { scale: 0.95, opacity: 0, filter: "blur(8px)" },
        { scale: 1, opacity: 1, filter: "blur(0px)", duration: 0.8, ease: "power3.out" }
      )
      .to(contentRef.current, {
        scale: 1.05,
        opacity: 0,
        filter: "blur(10px)",
        duration: 0.4,
        ease: "power2.in",
        delay: 0.6
      })
      .to(preloaderRef.current, {
        opacity: 0,
        duration: 0.5,
        ease: "power2.inOut"
      });

    return () => tl.kill();
  }, [onComplete]);

  return (
    <div
      ref={preloaderRef}
      data-liquid-ignore
      data-preloader
      className="fixed inset-0 z-[9999] bg-[#050505] flex items-center justify-center select-none overflow-hidden"
    >
      <div ref={contentRef} className="flex flex-col items-center gap-4">
        {/* Minimal Red Indicator Dot */}
        <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping"></div>

        {/* Minimal Typography */}
        <h1 
          className="text-2xl md:text-3xl font-black uppercase tracking-[0.3em] text-white"
          style={{ fontFamily: "'Bebas Neue', 'Impact', sans-serif" }}
        >
          MOIZ
        </h1>
        <button
          type="button"
          className="min-h-11 px-6 rounded border border-white/30 text-xs font-mono uppercase tracking-widest text-white"
          onClick={finish}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default MinimalPreloader;